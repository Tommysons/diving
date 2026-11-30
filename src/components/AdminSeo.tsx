'use client'
import {useState} from 'react'
type Metric={keys?:string[];clicks:number;impressions:number;ctr:number;position:number}
type Performance={range:{startDate:string;endDate:string};total:Metric|null;queries:Metric[];pages:Metric[]}
type Inspection={inspectionResult?:{indexStatusResult?:{verdict?:string;coverageState?:string;lastCrawlTime?:string;googleCanonical?:string;userCanonical?:string;indexingState?:string;robotsTxtState?:string}}}
type Sitemap={path:string;lastSubmitted?:string;lastDownloaded?:string;isPending?:boolean;errors?:string;warnings?:string}
const input='w-full rounded-lg border border-white/20 bg-[#0b3045] p-3 text-white'
const button='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536] disabled:opacity-50'
export default function AdminSeo(){
 const [days,setDays]=useState(28)
 const [data,setData]=useState<Performance|null>(null)
 const [url,setUrl]=useState('https://lokawndr.com/')
 const [inspected,setInspected]=useState('')
 const [inspection,setInspection]=useState<Inspection|null>(null)
 const [sitemaps,setSitemaps]=useState<Sitemap[]|null>(null)
 const [busy,setBusy]=useState('')
 const [notice,setNotice]=useState('')
 async function run(action:string,extra:Record<string,unknown>={}){
 if(busy)return
 setBusy(action);setNotice('')
 if(action==='performance')setData(null)
 if(action==='inspect'){setInspection(null);setInspected(url)}
 if(action==='sitemaps')setSitemaps(null)
 try{
 const r=await fetch('/api/dashboard/seo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...extra})})
 const d=await r.json().catch(()=>null)
 if(!r.ok||!d)throw Error(d?.error||'Request failed. Check your admin session.')
 if(action==='performance')setData(d)
 if(action==='inspect')setInspection(d)
 if(action==='sitemaps')setSitemaps(d.sitemap||[])
 if(action==='submit'){setNotice('Sitemap submitted. Refresh sitemap status to check Google processing.');setSitemaps(null)}
 }catch(e){setNotice(e instanceof Error?e.message:'Request failed')}finally{setBusy('')}
 }
 const index=inspection?.inspectionResult?.indexStatusResult
 const metrics=(m:Metric|null)=>m?[m.clicks.toLocaleString(),m.impressions.toLocaleString(),(m.ctr*100).toFixed(2)+'%',m.position.toFixed(1)]:['—','—','—','—']
 return <section className='space-y-6'>
 <header><h2 className='text-2xl font-bold'>SEO &amp; Indexing</h2><p className='text-sm text-slate-300'>Google Search Console · lokawndr.com · on-demand data</p><a className='text-cyan-200 underline' href='https://search.google.com/search-console' target='_blank' rel='noreferrer'>Open Google Search Console</a></header>
 {notice&&<p role='status' className='rounded-lg border border-cyan-200/30 p-3'>{notice}</p>}
 {busy&&<p role='status'>Contacting Google…</p>}
 <div className='space-y-4 rounded-xl border border-white/15 p-4'>
 <h3 className='text-xl font-semibold'>Search performance</h3>
 <div className='flex flex-wrap items-end gap-3'><label className='text-sm'>Reporting period<select className={input} disabled={!!busy} value={days} onChange={e=>{setDays(Number(e.target.value));setData(null)}}>{[7,28,90].map(n=><option key={n} value={n}>Last {n} days</option>)}</select></label><button className={button} disabled={!!busy} onClick={()=>void run('performance',{days})}>Load performance</button></div>
 <p className='text-xs text-slate-300'>{data?data.range.startDate+' to '+data.range.endDate:'Finalized web search data, ending three days ago.'}</p>
 <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>{['Clicks','Impressions','CTR','Average position'].map((label,i)=><div key={label} className='rounded-lg bg-white/10 p-3'><p className='text-xs'>{label}</p><p className='text-2xl font-semibold'>{metrics(data?.total||null)[i]}</p></div>)}</div>
 {data&&!data.total&&<p>No finalized data returned for this period.</p>}
 {data&&[['Top queries',data.queries],['Top pages',data.pages]].map(([label,rows])=><div key={String(label)} className='space-y-2'><h4 className='font-semibold'>{String(label)}</h4><div className='overflow-x-auto'><table className='w-full text-left text-sm'><thead><tr>{['Result','Clicks','Impressions','CTR','Position'].map(h=><th key={h} className='p-2'>{h}</th>)}</tr></thead><tbody>{(rows as Metric[]).map((m,i)=><tr key={i} className='border-t border-white/10'><td className='min-w-40 break-all p-2'>{m.keys?.[0]}</td>{metrics(m).map((v,j)=><td key={j} className='p-2'>{v}</td>)}</tr>)}</tbody></table></div>{!(rows as Metric[]).length&&<p className='text-sm'>No rows returned.</p>}</div>)}
 </div>
 <div className='space-y-3 rounded-xl border border-white/15 p-4'><h3 className='text-xl font-semibold'>URL inspection</h3><label className='block text-sm'>English or Russian page URL<input className={input} value={url} onChange={e=>setUrl(e.target.value)} disabled={!!busy}/></label><button className={button} disabled={!!busy||!url.trim()} onClick={()=>void run('inspect',{url})}>Inspect URL</button><p className='text-xs text-slate-300'>Shows Google&apos;s last known index status, not a live URL test. Request indexing manually in Search Console.</p>
 {inspection&&<div className='space-y-2 break-all'><p>{inspected}</p>{index?Object.entries(index).filter(([k,v])=>typeof v==='string'&&['verdict','coverageState','lastCrawlTime','googleCanonical','userCanonical','indexingState','robotsTxtState'].includes(k)).map(([k,v])=><p key={k}><strong>{k.replace(/([A-Z])/g,' $1')}: </strong>{String(v)}</p>):<p>No index status returned.</p>}</div>}</div>
 <div className='space-y-3 rounded-xl border border-white/15 p-4'><h3 className='text-xl font-semibold'>Sitemaps</h3><button className={button} disabled={!!busy} onClick={()=>void run('sitemaps')}>Refresh sitemap status</button>{['sitemap.xml','video-sitemap.xml'].map(s=><div key={s} className='flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3'><a href={'https://lokawndr.com/'+s} target='_blank' rel='noreferrer' className='underline'>{s}</a><button className={button} disabled={!!busy} onClick={()=>{if(window.confirm('Submit '+s+' to Google?'))void run('submit',{sitemap:s})}}>Submit sitemap</button></div>)}{sitemaps?.map(s=><div key={s.path} className='break-all rounded-lg bg-white/10 p-3 text-sm'><p>{s.path}</p><p>Last submitted: {s.lastSubmitted||'Unknown'} · Pending: {s.isPending?'Yes':'No'}</p><p>Errors: {s.errors??'Unknown'} · Warnings: {s.warnings??'Unknown'}</p></div>)}{sitemaps?.length===0&&<p>No submitted sitemaps returned.</p>}</div>
 </section>
}
