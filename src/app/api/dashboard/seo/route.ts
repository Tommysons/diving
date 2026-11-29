import { NextRequest, NextResponse } from 'next/server'
import { createSign } from 'node:crypto'
import { requireAdmin } from '@/lib/adminBookings'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const reply = (data: unknown, status=200) => NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})
const base = 'https://www.googleapis.com/webmasters/v3/sites/'
async function token(){
 const credentials=JSON.parse(process.env.GSC_SERVICE_ACCOUNT_JSON||'{}')
 if(!credentials.client_email||!credentials.private_key)throw Error('Search Console credentials are not configured correctly.')
 const now=Math.floor(Date.now()/1000)
 const encode=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url')
 const assertion=encode({alg:'RS256',typ:'JWT'})+'.'+encode({iss:credentials.client_email,scope:'https://www.googleapis.com/auth/webmasters',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600})
 const signature=createSign('RSA-SHA256').update(assertion).sign(credentials.private_key,'base64url')
 const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:assertion+'.'+signature}),cache:'no-store',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('Google authentication failed. Check the service account credentials.')
 const d=await r.json()
 if(!d.access_token)throw Error('Google authentication failed.')
 return String(d.access_token)
}
export async function POST(req:NextRequest){
 if(!await requireAdmin())return reply({error:'Forbidden'},403)
 if(req.headers.get('origin')!==req.nextUrl.origin)return reply({error:'Invalid origin'},403)
 const body=await req.json().catch(()=>null)
 const action=body?.action
 if(!['performance','inspect','sitemaps','submit'].includes(action))return reply({error:'Invalid action'},400)
 const site=process.env.GSC_SITE_URL
 if(!site||!['sc-domain:lokawndr.com','https://lokawndr.com/'].includes(site))return reply({error:'Configure the Search Console property in Vercel.'},503)
 let url=''
 if(action==='inspect'){
 try{const parsed=new URL(body.url);if(parsed.origin!=='https://lokawndr.com'||parsed.username||parsed.password||parsed.hash)throw Error();url=parsed.href}catch{return reply({error:'Enter a valid https://lokawndr.com page URL.'},400)}
 }
 if(action==='submit'&&!['sitemap.xml','video-sitemap.xml'].includes(body.sitemap))return reply({error:'Invalid sitemap'},400)
 try{
 const access=await token()
 const call=async(path:string,method='GET',payload?:unknown)=>{
 const r=await fetch(path,{method,headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload),cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error('Google Search Console returned HTTP '+r.status+'. Check property access or API quota.')
 return r.status===204||method==='PUT'?{}:await r.json()
 }
 const endpoint=base+encodeURIComponent(site)
 if(action==='inspect')return reply(await call('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect','POST',{inspectionUrl:url,siteUrl:site,languageCode:'en-US'}))
 if(action==='sitemaps')return reply(await call(endpoint+'/sitemaps'))
 if(action==='submit'){await call(endpoint+'/sitemaps/'+encodeURIComponent('https://lokawndr.com/'+body.sitemap),'PUT');return reply({success:true})}
 const days=[7,28,90].includes(body.days)?body.days:28
 const end=new Date(Date.now()-3*86400000),start=new Date(end.getTime()-(days-1)*86400000)
 const range={startDate:start.toISOString().slice(0,10),endDate:end.toISOString().slice(0,10),dataState:'final',type:'web'}
 const [total,queries,pages]=await Promise.all([[],['query'],['page']].map(dimensions=>call(endpoint+'/searchAnalytics/query','POST',{...range,dimensions,rowLimit:dimensions.length?25:1})))
 return reply({range,total:total.rows?.[0]||null,queries:queries.rows||[],pages:pages.rows||[]})
 }catch(e){const message=e instanceof Error&&/^(Google |Search Console )/.test(e.message)?e.message:'Unable to connect to Search Console. Check configuration and retry.';return reply({error:message},502)}
}
