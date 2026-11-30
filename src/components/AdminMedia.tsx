'use client'
import Image from 'next/image'
import {useEffect,useState,useRef} from 'react'
type Media={_id:string;name:string;url:string;country:string;destination:string;activity:string;altEn:string;altRu:string;bytes:number;location?:string;locationSlug?:string;locationType?:string}
type Options={countries:string[];destinations:{country:string;name:string}[];activities:{name:string;locationLabel:string}[];locations:{country:string;destination:string;activity:string;name:string;slug:string}[]}
const same=(a:string,b:string)=>a.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-')===b.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-')
const unique=(a:string[])=>[...new Set(a.filter(Boolean))].sort()
const fields=['name','country','destination','activity','altEn','altRu'] as const
const labels=['Image name','Country','Destination','Activity','English alternative text','Russian alternative text']
const input='w-full rounded-lg border border-white/20 bg-[#0b3045] p-3 text-white'
async function optimize(file:File){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25*1024*1024)throw Error('Choose a JPEG, PNG or WebP image under 25 MB.')
 const image=await createImageBitmap(file)
 try{
 const ratio=Math.min(1,1920/Math.max(image.width,image.height))
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio))
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image processing unavailable')
 ctx.drawImage(image,0,0,canvas.width,canvas.height)
 for(const quality of [.8,.7,.6,.5]){
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',quality))
 if(blob?.type==='image/webp'&&blob.size<=2*1024*1024)return blob
 }
 throw Error('Unable to compress image below 2 MB.')
 }finally{image.close()}
}
export default function AdminMedia(){
 const [originals,setOriginals]=useState<{id:string;url:string;altEn:string}[]>([])
 const [publishedPhotos,setPublishedPhotos]=useState<Record<string,{url:string;altEn:string}>>({})
 const [gallery,setGallery]=useState<string[]>([])
 const [cover,setCover]=useState('')
 const [galleryReady,setGalleryReady]=useState(false)
 const requestVersion=useRef(0)
 const [targets,setTargets]=useState<{page:string;name:string;country:string;destination:string;activity:string}[]>([])
 const [country,setCountry]=useState('Maldives'),[destination,setDestination]=useState('Dhaalu Atoll'),[activity,setActivity]=useState('Scuba diving')
 const [page,setPage]=useState('/destinations/maldives/bandidhoo-giri')
 const target=targets.find(t=>t.page===page)
 const matching=targets.filter(t=>t.country===country&&t.destination===destination&&t.activity===activity)
 function changePage(v:string){requestVersion.current++;setGalleryReady(false);setGallery([]);setCover('');setPage(v)}
 async function loadGallery(){const version=++requestVersion.current;setGalleryReady(false);if(!page)return;try{const r=await fetch('/api/dashboard/media/gallery?page='+encodeURIComponent(page),{cache:'no-store'});if(!r.ok)throw Error('Gallery unavailable');const g=await r.json();if(version!==requestVersion.current)return;setOriginals(g.originalPhotos);setPublishedPhotos(Object.fromEntries(g.ids.map((id:string,i:number)=>[id,g.photos[i]])));setGallery(g.ids);setCover(g.coverId);setGalleryReady(true)}catch{if(version===requestVersion.current)setNotice('Unable to load published gallery')}}
 async function publishGallery(){if(!galleryReady||busy||!gallery.length||!cover||!window.confirm('Replace the public gallery selection on both language pages? Source files will not be deleted.'))return;setBusy(true);try{const r=await fetch('/api/dashboard/media/gallery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page,ids:gallery,coverId:cover})});if(!r.ok)throw Error('Publishing failed');setNotice('Gallery published in English and Russian.')}catch(e){setNotice(e instanceof Error?e.message:'Publishing failed')}finally{setBusy(false)}}
 const [options,setOptions]=useState<Options|null>(null)
 const [items,setItems]=useState<Media[]>([])
 const [form,setForm]=useState<Record<string,string>>({})
 const [file,setFile]=useState<File|null>(null)
 const [search,setSearch]=useState('')
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 async function load(){try{const r=await fetch('/api/dashboard/media',{cache:'no-store'});if(!r.ok)throw Error('Unable to load media library');setItems(await r.json());const o=await fetch('/api/dashboard/media/options',{cache:'no-store'});if(!o.ok)throw Error('Unable to load classification options');setOptions(await o.json())}catch(e){setNotice(e instanceof Error?e.message:'Loading failed')}}
 useEffect(()=>{let active=true;const controller=new AbortController();async function initialLoad(){try{const r=await fetch('/api/dashboard/media',{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('Unable to load media library');const rows=await r.json();if(active)setItems(rows);const o=await fetch('/api/dashboard/media/options',{cache:'no-store',signal:controller.signal});if(!o.ok)throw Error('Unable to load classification options');const options=await o.json();if(active)setOptions(options)}catch(e){if(active)setNotice(e instanceof Error?e.message:'Loading failed')}}void initialLoad();fetch('/api/dashboard/media/gallery',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{if(active)setTargets(rows)}).catch(()=>{if(active)setNotice('Unable to load gallery targets')});return()=>{active=false;controller.abort()}},[])
 useEffect(()=>{let active=true;async function refresh(){await Promise.resolve();if(active)await loadGallery()}void refresh();return()=>{active=false;requestVersion.current++}},[page])
 async function upload(){
 if(!file||busy)return
 if(!form.name?.trim()||!form.altEn?.trim()||!form.altRu?.trim()){setNotice('Complete image name and both alternative texts.');return}
 if(!window.confirm('Upload this photograph to public storage? Anyone with its URL can view it.'))return
 setBusy(true);setNotice('Optimizing image…')
 try{
 const blob=await optimize(file)
 const data=new FormData();data.append('image',blob,'image.webp');[...fields,'location','locationSlug','locationType'].forEach(k=>data.append(k,form[k]||''))
 setNotice('Uploading image…')
 const r=await fetch('/api/dashboard/media',{method:'POST',body:data})
 const row=await r.json().catch(()=>null)
 if(!r.ok||!row)throw Error(row?.error||'Upload failed')
 setItems(old=>[row,...old]);setFile(null);setForm({});setNotice('Image uploaded successfully. Optimized size: '+Math.round(row.bytes/1024)+' KB.')
 }catch(e){setNotice(e instanceof Error?e.message:'Upload failed')}finally{setBusy(false)}
 }
 const activityLabel=options?.activities.find(a=>same(a.name,form.activity||''))?.locationLabel||'Location'
 const locations=options?.locations.filter(x=>same(x.country,form.country||'')&&same(x.destination,form.destination||'')&&same(x.activity,form.activity||''))||[]
 function choose(k:string,v:string){setForm(old=>({...old,[k]:v,...(k==='country'?{destination:''}:{}),location:'',locationSlug:'',locationType:k==='activity'?(options?.activities.find(a=>same(a.name,v))?.locationLabel||'Location'):old.locationType||''}))}
 function dropdown(k:string,label:string,values:string[]){return <label className='block text-sm'>{label}<select className={input} value={form[k]||''} onChange={e=>choose(k,e.target.value)}><option value=''>Select {label.toLowerCase()}</option>{unique(values).map(v=><option key={v}>{v}</option>)}</select></label>}
 const visible=items.filter(x=>[...fields,'location' as const].some(k=>(x[k]||'').toLowerCase().includes(search.toLowerCase())))
 return <section className='space-y-5'><h2 className='text-2xl font-bold'>Media Library</h2><p className='text-sm text-slate-300'>Upload public website photos. Originals stay on your device; optimized WebP images are stored in Blob. Keep a separate backup of your originals.</p>
 <fieldset disabled={busy} className='space-y-3 rounded-xl border border-white/20 p-4'><legend className='px-2 font-semibold'>Upload photograph</legend>
 <label className='block text-sm'>Choose image<input type='file' accept='image/jpeg,image/png,image/webp' className={input} onChange={e=>{const f=e.target.files?.[0]||null;setFile(f);if(f)setForm(old=>({...old,name:f.name.replace(/\.[^.]+$/,'')}))}}/></label>
 <div className='grid gap-3 sm:grid-cols-2'>{fields.filter(k=>!['country','destination','activity'].includes(k)).map(k=><label className='block text-sm' key={k}>{labels[fields.indexOf(k)]}<input className={input} maxLength={300} value={form[k]||''} onChange={e=>setForm(old=>({...old,[k]:e.target.value}))}/></label>)}{dropdown('country','Country',options?.countries||[])}{dropdown('destination','Destination',options?.destinations.filter(x=>same(x.country,form.country||'')).map(x=>x.name)||[])}{dropdown('activity','Activity',options?.activities.map(x=>x.name)||[])}<label className='block text-sm'>{activityLabel}<select className={input} value={form.locationSlug||''} onChange={e=>{const x=locations.find(x=>x.slug===e.target.value);setForm(old=>({...old,locationSlug:x?.slug||'',location:x?.name||'',locationType:activityLabel}))}}><option value=''>Unassigned</option>{locations.map((x,i)=><option key={x.slug+'-'+i} value={x.slug}>{x.name}</option>)}</select></label></div><p className='text-xs text-slate-300'>Classification only. To add activities or locations, save a draft in the corresponding dashboard section. This does not publish images to public pages.</p>
 <button type='button' disabled={!file||busy} onClick={()=>void upload()} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536] disabled:opacity-50'>{busy?'Processing…':'Optimize and upload'}</button></fieldset>
 {notice&&<p role='status' className='rounded-lg bg-white/10 p-3'>{notice}</p>}
 <div className='flex gap-2'><input className={input} aria-label='Search media' placeholder='Search name, country, destination or activity' value={search} onChange={e=>setSearch(e.target.value)}/><button onClick={()=>void load()} disabled={busy}>Refresh</button></div>
 <div className='grid gap-3 sm:grid-cols-2'>{[{label:'Country',value:country,values:unique(targets.map(t=>t.country)),change:(v:string)=>{setCountry(v);setDestination('');setActivity('');changePage('')}},{label:'Destination',value:destination,values:unique(targets.filter(t=>t.country===country).map(t=>t.destination)),change:(v:string)=>{setDestination(v);setActivity('');changePage('')}},{label:'Activity',value:activity,values:unique(targets.filter(t=>t.country===country&&t.destination===destination).map(t=>t.activity)),change:(v:string)=>{setActivity(v);changePage('')}}].map(s=><label key={s.label}>{s.label}<select disabled={busy} className={input} value={s.value} onChange={e=>s.change(e.target.value)}><option value=''>Select</option>{s.values.map(v=><option key={v}>{v}</option>)}</select></label>)}<label>{options?.activities.find(a=>a.name===activity)?.locationLabel||'Location'}<select disabled={busy} className={input} value={page} onChange={e=>changePage(e.target.value)}><option value=''>Select location</option>{matching.map(t=><option key={t.page} value={t.page}>{t.name}</option>)}</select></label></div>
 <fieldset disabled={busy||!galleryReady} className='space-y-3 rounded-xl border border-white/20 p-4'><legend className='px-2 font-semibold'>Gallery publishing</legend><p>{target?.name||'Select location'} · English and Russian</p><p className='text-xs'>Manage all original and uploaded photographs. Select a cover and keep at least one photo. Changes are public only after publishing.</p>{gallery.map((id,i)=><div key={id} className='flex flex-wrap items-center gap-2'><Image width={112} height={80} unoptimized src={originals.find(x=>x.id===id)?.url||items.find(x=>x._id===id)?.url||publishedPhotos[id]?.url||'/images/badge.webp'} alt={originals.find(x=>x.id===id)?.altEn||items.find(x=>x._id===id)?.altEn||publishedPhotos[id]?.altEn||'Gallery photograph'} className='h-20 w-28 rounded object-cover'/><span>{items.find(x=>x._id===id)?.name||id}</span><button disabled={i===0} onClick={()=>setGallery(old=>old.map((v,j)=>j===i?old[i-1]:j===i-1?id:v))}>↑</button><button disabled={i===gallery.length-1} onClick={()=>setGallery(old=>old.map((v,j)=>j===i?old[i+1]:j===i+1?id:v))}>↓</button><button onClick={()=>{setGallery(old=>old.filter(v=>v!==id));if(cover===id)setCover(gallery.find(v=>v!==id)||'')}}>Remove</button><label><input type='radio' name='gallery-cover' checked={cover===id} onChange={()=>setCover(id)}/> Cover</label></div>)}{originals.filter(x=>!gallery.includes(x.id)).map(x=><button key={x.id} className='flex items-center gap-2 underline' onClick={()=>{setGallery(old=>[...old,x.id]);if(!cover)setCover(x.id)}}><Image width={64} height={48} unoptimized src={x.url} alt={x.altEn} className='h-12 w-16 rounded object-cover'/>Restore {x.id}</button>)}<div className='flex flex-wrap gap-3'><button className='rounded-lg bg-cyan-100 px-4 py-2 text-[#062536]' disabled={!gallery.length||!cover} onClick={()=>void publishGallery()}>Publish gallery</button><button onClick={()=>void loadGallery()}>Reload published selection</button><a href={page} target='_blank' rel='noreferrer'>View English</a><a href={'/ru'+page} target='_blank' rel='noreferrer'>View Russian</a></div></fieldset>
 <p className='text-sm'>{visible.length} images shown</p>
 <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>{visible.map(x=><article key={x._id} className='min-w-0 space-y-2 rounded-xl border border-white/20 p-3'><Image width={640} height={360} unoptimized src={x.url} alt={x.altEn} loading='lazy' className='aspect-video w-full rounded-lg object-cover'/><h3 className='break-words font-semibold'>{x.name}</h3><button disabled={busy||!galleryReady||gallery.includes(x._id)||gallery.length>=30} className='underline disabled:opacity-50' onClick={()=>{setGallery(old=>[...old,x._id]);if(!cover)setCover(x._id)}}>{gallery.includes(x._id)?'Selected':'Add to gallery'}</button><p className='text-xs'>{[x.country,x.destination,x.activity,x.location].filter(Boolean).join(' · ')} · {Math.round(x.bytes/1024)} KB</p><p className='break-words text-sm'>{x.altEn}</p><p className='break-words text-sm'>{x.altRu}</p><div className='flex gap-3 text-sm'><a href={x.url} target='_blank' rel='noreferrer' className='underline'>View image</a><button onClick={async()=>{try{await navigator.clipboard.writeText(x.url);setNotice('Image URL copied. Paste it into a CMS image field.')}catch{setNotice('Copy failed. Open image and copy the address.')}}} className='underline'>Copy URL</button></div></article>)}</div></section>
}
