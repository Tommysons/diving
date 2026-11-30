import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { bookingDb, requireAdmin } from '@/lib/adminBookings'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})
export async function GET(){
 if(!await requireAdmin())return reply({error:'Forbidden'},403)
 try{return reply(await (await bookingDb()).collection('media_library').find({}).sort({createdAt:-1}).limit(500).toArray())}catch{return reply({error:'Unable to load media'},503)}
}
export async function POST(req:NextRequest){
 if(!await requireAdmin())return reply({error:'Forbidden'},403)
 if(req.headers.get('origin')!==req.nextUrl.origin)return reply({error:'Invalid origin'},403)
 const token=process.env.BLOB_READ_WRITE_TOKEN
 if(!token)return reply({error:'Blob storage is not configured'},503)
 try{
 const form=await req.formData()
 const file=form.get('image')
 if(!(file instanceof File)||file.type!=='image/webp'||file.size>2*1024*1024||file.size<16)return reply({error:'WebP image up to 2 MB required'},400)
 const bytes=Buffer.from(await file.arrayBuffer())
 if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')return reply({error:'Invalid WebP image'},400)
 const fields=Object.fromEntries(['name','country','destination','activity','altEn','altRu','location','locationSlug','locationType'].map(k=>[k,String(form.get(k)||'').trim().slice(0,300)]))
 if(!fields.name||!fields.altEn||!fields.altRu)return reply({error:'Name and both alternative texts are required'},400)
 const db=await bookingDb()
 const path='media/'+randomUUID()+'.webp'
 const res=await fetch('https://blob.vercel-storage.com/'+path,{method:'PUT',headers:{authorization:'Bearer '+token,'x-api-version':'7','x-content-type':'image/webp','x-add-random-suffix':'0','x-vercel-blob-access':'public'},body:new Uint8Array(bytes),redirect:'error',signal:AbortSignal.timeout(20000)})
 if(!res.ok)return reply({error:'Blob upload failed (HTTP '+res.status+'). Check public store configuration.'},502)
 const blob=await res.json()
 const url=new URL(blob.url)
 if(url.protocol!=='https:'||!url.hostname.endsWith('.public.blob.vercel-storage.com'))return reply({error:'Unexpected storage URL'},502)
 const row={...fields,url:url.href,bytes:file.size,createdAt:new Date()}
 const result=await db.collection('media_library').insertOne(row)
 return reply({...row,_id:result.insertedId},201)
 }catch{return reply({error:'Media upload failed. Check storage and database configuration.'},502)}
}
