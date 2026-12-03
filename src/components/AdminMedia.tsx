'use client'
import Image from 'next/image'
import {useCallback,useEffect,useState,useRef} from 'react'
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
 const [savedGallery,setSavedGallery]=useState<{ids:string[];cover:string}>({ids:[],cover:''})
 const [galleryReady,setGalleryReady]=useState(false)
 const requestVersion=useRef(0)
 const [notice,setNotice]=useState('')
 const [targets,setTargets]=useState<{page:string;name:string;country:string;destination:string;activity:string}[]>([])
 const [country,setCountry]=useState('Maldives'),[destination,setDestination]=useState('Dhaalu Atoll'),[activity,setActivity]=useState('Scuba diving')
 const [page,setPage]=useState('/destinations/maldives/bandidhoo-giri')
 const target=targets.find(t=>t.page===page)
 const matching=targets.filter(t=>t.country===country&&t.destination===destination&&t.activity===activity)
 function changePage(v:string){requestVersion.current++;setGalleryReady(false);setGallery([]);setCover('');setPage(v)}
 const loadGallery=useCallback((selectedPage:string)=>{
  if(!selectedPage)return
  const version=++requestVersion.current
  return fetch('/api/dashboard/media/gallery?page='+encodeURIComponent(selectedPage),{cache:'no-store'})
   .then(response=>{
    if(!response.ok)throw Error('Gallery unavailable')
    return response.json()
   })
   .then(galleryData=>{
    if(version!==requestVersion.current)return
    setOriginals(galleryData.originalPhotos)
    setPublishedPhotos(Object.fromEntries(galleryData.ids.map((id:string,i:number)=>[id,galleryData.photos[i]])))
    setGallery(galleryData.ids)
    setCover(galleryData.coverId)
    setSavedGallery({ids:galleryData.ids,cover:galleryData.coverId})
    setGalleryReady(true)
   })
   .catch(()=>{
    if(version===requestVersion.current)setNotice('Unable to load published gallery')
   })
 },[setOriginals,setPublishedPhotos,setGallery,setCover,setGalleryReady,setNotice])
 async function publishGallery(){if(!galleryReady||busy||!gallery.length||!cover||!window.confirm('Replace the public gallery selection on both language pages? Source files will not be deleted.'))return;setBusy(true);try{const r=await fetch('/api/dashboard/media/gallery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page,ids:gallery,coverId:cover})});if(!r.ok){const data=await r.json().catch(()=>null);throw Error(data?.error||'Publishing failed')}setSavedGallery({ids:[...gallery],cover});setNotice('Gallery published in English and Russian.')}catch(e){setNotice(e instanceof Error?e.message:'Publishing failed')}finally{setBusy(false)}}
 const [options,setOptions]=useState<Options|null>(null)
 const [items,setItems]=useState<Media[]>([])
 const [editing,setEditing]=useState<Media|null>(null)
 const [form,setForm]=useState<Record<string,string>>({})
 const [files,setFiles]=useState<File[]>([])
 const [fileNames,setFileNames]=useState<string[]>([])
 const editFormRef=useRef<HTMLFieldSetElement>(null)
 const editNameRef=useRef<HTMLInputElement>(null)
 const editingId=editing?._id
 useEffect(()=>{
  if(!editingId)return
  editFormRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})
  editNameRef.current?.focus({preventScroll:true})
 },[editingId])
 const [fileInputKey,setFileInputKey]=useState(0)
 const [search,setSearch]=useState('')
 const [busy,setBusy]=useState(false)
 async function deleteImage(item:Media){
  if(busy||!window.confirm(`Permanently delete “${item.name}”? This cannot be undone. Gallery and saved-content references will be checked, but copied links and uses outside this website cannot be detected.`))return
  if(window.prompt('Type DELETE to confirm permanent deletion:')!=='DELETE')return
  setBusy(true)
  try{
   const response=await fetch('/api/dashboard/media',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item._id,confirm:'DELETE'})})
   const data=await response.json()
   if(!response.ok)throw Error([data.error,...(data.references||[])].join(' '))
   setItems(old=>old.filter(x=>x._id!==item._id));setGallery(old=>old.filter(id=>id!==item._id));setNotice('Image permanently deleted.')
  }catch(error){setNotice(error instanceof Error?error.message:'Deletion failed')}finally{setBusy(false)}
 }
 async function saveDetails(){
  if(!editing||busy)return
  setBusy(true)
  try{
   const response=await fetch('/api/dashboard/media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:editing._id,name:editing.name,country:editing.country||'',destination:editing.destination||'',activity:editing.activity||'',location:editing.location||'',locationSlug:editing.locationSlug||'',locationType:editing.locationType||'',altEn:editing.altEn,altRu:editing.altRu})})
   const row=await response.json()
   if(!response.ok)throw Error(row.error||'Unable to save details')
   setItems(old=>old.map(item=>item._id===row._id?row:item));setEditing(null);setNotice('Image details saved. Published galleries will use the updated alternative text.')
  }catch(error){setNotice(error instanceof Error?error.message:'Unable to save details')}finally{setBusy(false)}
 }
 const load=useCallback(()=>{
  return fetch('/api/dashboard/media',{cache:'no-store'})
   .then(response=>{
    if(!response.ok)throw Error('Unable to load media library')
    return response.json()
   })
   .then(data=>{
    setItems(data)
    return fetch('/api/dashboard/media/options',{cache:'no-store'})
   })
   .then(response=>{
    if(!response.ok)throw Error('Unable to load classification options')
    return response.json()
   })
   .then(setOptions)
   .catch(error=>setNotice(error instanceof Error?error.message:'Loading failed'))
 },[setItems,setOptions,setNotice])
 useEffect(()=>{
  void load()
  fetch('/api/dashboard/media/gallery').then(response=>{
   if(!response.ok)throw Error()
   return response.json()
  }).then(setTargets).catch(()=>setNotice('Unable to load gallery targets'))
 },[load])
 useEffect(()=>{
  void loadGallery(page)
 },[loadGallery,page])
 async function upload(){
 if(!files.length||busy)return
 if((files.length===1&&!form.name?.trim())||(files.length>1&&fileNames.some(name=>!name.trim()))||!form.altEn?.trim()||!form.altRu?.trim()){setNotice('Complete each image name and both alternative texts.');return}
 if(!window.confirm(`Upload ${files.length} photograph(s) to public storage? Anyone with their URLs can view them. The alternative text and classification will be applied to every selected image.`))return
 setBusy(true);setNotice('Optimizing image…')
 const failures:File[]=[]
 const failedNames:string[]=[]
 const failureReasons:string[]=[]
 let uploaded=0
 for(const [index,file] of files.entries()){
  try{
   setNotice(`Processing ${index+1} of ${files.length}: ${file.name}`)
   const blob=await optimize(file)
   const data=new FormData();data.append('image',blob,'image.webp')
   ;[...fields,'location','locationSlug','locationType'].forEach(k=>data.append(k,k==='name'&&files.length>1?fileNames[index].trim():form[k]||''))
   const r=await fetch('/api/dashboard/media',{method:'POST',body:data})
   const row=await r.json().catch(()=>null)
   if(!r.ok||!row)throw Error(row?.error||'Upload failed')
   setItems(old=>[row,...old]);uploaded++
  }catch(error){failures.push(file);failedNames.push(files.length>1?fileNames[index]:form.name||'');failureReasons.push(`${file.name}: ${error instanceof Error?error.message:'Upload failed'}`)}
 }
 setFiles(failures)
 setFileNames(failedNames)
 if(failures.length===1)setForm(old=>({...old,name:failedNames[0]}))
 setFileInputKey(old=>old+1)
 if(!failures.length)setForm({})
 setNotice(failures.length?`${uploaded} uploaded. ${failures.length} failed. ${failureReasons.join(' · ')}. Retry the remaining images.`:`${uploaded} image(s) uploaded successfully.`)
 setBusy(false)
 }
 const activityLabel=options?.activities.find(a=>same(a.name,form.activity||''))?.locationLabel||'Location'
 const locations=options?.locations.filter(x=>same(x.country,form.country||'')&&same(x.destination,form.destination||'')&&same(x.activity,form.activity||''))||[]
 function choose(k:string,v:string){setForm(old=>({...old,[k]:v,...(k==='country'?{destination:''}:{}),location:'',locationSlug:'',locationType:k==='activity'?(options?.activities.find(a=>same(a.name,v))?.locationLabel||'Location'):old.locationType||''}))}
 function dropdown(k:string,label:string,values:string[]){return <label className='block text-sm'>{label}<select className={input} value={form[k]||''} onChange={e=>choose(k,e.target.value)}><option value=''>Select {label.toLowerCase()}</option>{unique(values).map(v=><option key={v}>{v}</option>)}</select></label>}
 const galleryChanged=galleryReady&&(cover!==savedGallery.cover||gallery.length!==savedGallery.ids.length||gallery.some((id,i)=>id!==savedGallery.ids[i]))
 const visible=items.filter(x=>[...fields,'location' as const].some(k=>(x[k]||'').toLowerCase().includes(search.toLowerCase())))
 return <section className='space-y-5'><h2 className='text-2xl font-bold'>Media Library</h2><p className='text-sm text-slate-300'>Upload public website photos. Originals stay on your device; optimized WebP images are stored in Blob. Keep a separate backup of your originals.</p>
 <fieldset disabled={busy} className='space-y-3 rounded-xl border border-white/20 p-4'><legend className='px-2 font-semibold'>Upload photograph</legend>
 <label className='block text-sm'>Choose images<input key={fileInputKey} type='file' multiple accept='image/jpeg,image/png,image/webp' className={input} onChange={e=>{const selected=Array.from(e.target.files||[]);setFiles(selected);setFileNames(selected.map(file=>file.name.replace(/\.[^.]+$/,'').slice(0,300)));if(selected.length===1)setForm(old=>({...old,name:selected[0].name.replace(/\.[^.]+$/,'')}))}}/></label>
 {files.length>0&&<p className='break-words text-sm'>Selected: {files.map(file=>file.name).join(', ')}</p>}
 {files.length>1&&<div className='space-y-3'><p className='text-sm'>Name each image below. The alternative text and classification apply to all selected images.</p>{files.map((file,index)=><label className='block text-sm' key={index}>Image name for {file.name}<input className={input} maxLength={300} value={fileNames[index]||''} onChange={e=>setFileNames(old=>old.map((name,i)=>i===index?e.target.value:name))}/></label>)}</div>}
 <div className='grid gap-3 sm:grid-cols-2'>{fields.filter(k=>!['country','destination','activity'].includes(k)&&(k!=='name'||files.length<=1)).map(k=><label className='block text-sm' key={k}>{labels[fields.indexOf(k)]}<input className={input} maxLength={300} value={form[k]||''} onChange={e=>setForm(old=>({...old,[k]:e.target.value}))}/></label>)}{dropdown('country','Country',options?.countries||[])}{dropdown('destination','Destination',options?.destinations.filter(x=>same(x.country,form.country||'')).map(x=>x.name)||[])}{dropdown('activity','Activity',options?.activities.map(x=>x.name)||[])}<label className='block text-sm'>{activityLabel}<select className={input} value={form.locationSlug||''} onChange={e=>{const x=locations.find(x=>x.slug===e.target.value);setForm(old=>({...old,locationSlug:x?.slug||'',location:x?.name||'',locationType:activityLabel}))}}><option value=''>Unassigned</option>{locations.map((x,i)=><option key={x.slug+'-'+i} value={x.slug}>{x.name}</option>)}</select></label></div><p className='text-xs text-slate-300'>Classification only. To add activities or locations, save a draft in the corresponding dashboard section. This does not publish images to public pages.</p>
 <button type='button' disabled={!files.length||busy} onClick={()=>void upload()} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536] disabled:opacity-50'>{busy?'Processing…':'Optimize and upload'}</button></fieldset>
 {notice&&<p role='status' className='rounded-lg bg-white/10 p-3'>{notice}</p>}
 {editing&&<fieldset ref={editFormRef} disabled={busy} className='space-y-3 rounded-xl border border-white/20 p-4'><legend className='px-2 font-semibold'>Edit image details</legend>
 <div className='grid gap-3 sm:grid-cols-2'>{(['name','altEn','altRu','country','destination','activity','location'] as const).map(key=><label className='block text-sm' key={key}>{({name:'Image name',altEn:'English alternative text',altRu:'Russian alternative text',country:'Country',destination:'Destination',activity:'Activity',location:'Location'})[key]}<input ref={key==='name'?editNameRef:undefined} className={input} maxLength={300} value={editing[key]||''} onChange={e=>setEditing(old=>old?{...old,[key]:e.target.value,...(['country','destination','activity','location'].includes(key)?{locationSlug:'',locationType:''}:{})}:null)}/></label>)}</div>
 <div className='flex gap-4'><button type='button' onClick={()=>void saveDetails()} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536]'>Save details</button><button type='button' onClick={()=>setEditing(null)}>Cancel</button></div></fieldset>}
 <div className='flex gap-2'><input className={input} aria-label='Search media' placeholder='Search name, country, destination or activity' value={search} onChange={e=>setSearch(e.target.value)}/><button onClick={()=>void load()} disabled={busy}>Refresh</button></div>
 <div className='grid gap-3 sm:grid-cols-2'>
 <label>Country<select disabled={busy} className={input} value={country} onChange={e=>{setCountry(e.target.value);setDestination('');setActivity('');changePage('')}}><option value=''>Select</option>{unique(targets.map(t=>t.country)).map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Destination<select disabled={busy} className={input} value={destination} onChange={e=>{setDestination(e.target.value);setActivity('');changePage('')}}><option value=''>Select</option>{unique(targets.filter(t=>t.country===country).map(t=>t.destination)).map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Activity<select disabled={busy} className={input} value={activity} onChange={e=>{setActivity(e.target.value);changePage('')}}><option value=''>Select</option>{unique(targets.filter(t=>t.country===country&&t.destination===destination).map(t=>t.activity)).map(v=><option key={v}>{v}</option>)}</select></label>
 <label>{options?.activities.find(a=>a.name===activity)?.locationLabel||'Location'}<select disabled={busy} className={input} value={page} onChange={e=>changePage(e.target.value)}><option value=''>Select location</option>{matching.map(t=><option key={t.page} value={t.page}>{t.name}</option>)}</select></label></div>
 <fieldset disabled={busy||!galleryReady} className='space-y-3 rounded-xl border border-white/20 p-4'><legend className='px-2 font-semibold'>Gallery publishing</legend><p>{target?.name||'Select location'} · English and Russian</p><p className='text-xs'>Remove a photograph from this gallery, then select Publish gallery to save. Removed photographs remain in the Media Library until permanently deleted.</p>{galleryChanged&&<p role='status' className='rounded-lg border border-amber-300/60 bg-amber-200/10 p-3 text-amber-100'>You have unpublished gallery changes. Select Publish gallery to update both language pages.</p>}{gallery.map((id,i)=>{ const photo=originals.find(x=>x.id===id)||items.find(x=>x._id===id)||publishedPhotos[id]; return <div key={id} className='flex flex-wrap items-center gap-2'>{photo?.url&&<Image src={photo.url} width={112} height={80} unoptimized={photo.url.startsWith('https://')} alt={photo.altEn||'Gallery photograph'} className='h-20 w-28 rounded object-cover'/>}<span>{items.find(x=>x._id===id)?.name||id}</span><button aria-label={'Move '+(items.find(x=>x._id===id)?.name||id)+' up'} disabled={i===0} onClick={()=>setGallery(old=>old.map((v,j)=>j===i?old[i-1]:j===i-1?id:v))}>↑</button><button aria-label={'Move '+(items.find(x=>x._id===id)?.name||id)+' down'} disabled={i===gallery.length-1} onClick={()=>setGallery(old=>old.map((v,j)=>j===i?old[i+1]:j===i+1?id:v))}>↓</button><button type='button' aria-label={'Remove '+(items.find(x=>x._id===id)?.name||id)+' from gallery'} className='underline' onClick={()=>{setGallery(old=>old.filter(v=>v!==id));if(cover===id)setCover(gallery.find(v=>v!==id)||'')}}>Remove from gallery</button><label><input type='radio' name='gallery-cover' checked={cover===id} onChange={()=>setCover(id)}/> Cover</label></div>})}{originals.filter(x=>!gallery.includes(x.id)).map(x=><button key={x.id} className='flex items-center gap-2 underline' onClick={()=>{setGallery(old=>[...old,x.id]);if(!cover)setCover(x.id)}}><Image src={x.url} width={64} height={48} unoptimized={x.url.startsWith('https://')} alt={x.altEn} className='h-12 w-16 rounded object-cover'/>Restore {x.id}</button>)}<div className='flex flex-wrap gap-3'><button className='rounded-lg bg-cyan-100 px-4 py-2 text-[#062536]' disabled={!gallery.length||!cover} onClick={()=>void publishGallery()}>Publish gallery</button><button onClick={()=>{setGalleryReady(false);void loadGallery(page)}}>Reload published selection</button><a href={page} target='_blank' rel='noreferrer'>View English</a><a href={'/ru'+page} target='_blank' rel='noreferrer'>View Russian</a></div></fieldset>
 <p className='text-sm'>{visible.length} images shown</p>
 <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>{visible.map(x=><article key={x._id} className='min-w-0 space-y-2 rounded-xl border border-white/20 p-3'><Image src={x.url} width={480} height={270} unoptimized={x.url.startsWith('https://')} alt={x.altEn} loading='lazy' className='aspect-video w-full rounded-lg object-cover'/><h3 className='break-words font-semibold'>{x.name}</h3><button disabled={busy||!galleryReady||gallery.includes(x._id)||gallery.length>=30} className='underline disabled:opacity-50' onClick={()=>{setGallery(old=>[...old,x._id]);if(!cover)setCover(x._id)}}>{gallery.includes(x._id)?'Selected':'Add to gallery'}</button><p className='text-xs'>{[x.country,x.destination,x.activity,x.location].filter(Boolean).join(' · ')} · {Math.round(x.bytes/1024)} KB</p><p className='break-words text-sm'>{x.altEn}</p><p className='break-words text-sm'>{x.altRu}</p><div className='flex flex-wrap gap-3 text-sm'><button type='button' disabled={busy} onClick={()=>{if(editing?._id===x._id){editFormRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});editNameRef.current?.focus({preventScroll:true})}else setEditing({...x})}} className='underline'>Edit details</button><button type='button' disabled={busy} onClick={()=>void deleteImage(x)} className='underline'>Delete permanently</button><a href={x.url} target='_blank' rel='noreferrer' className='underline'>View image</a><button onClick={async()=>{try{await navigator.clipboard.writeText(x.url);setNotice('Image URL copied. Paste it into a CMS image field.')}catch{setNotice('Copy failed. Open image and copy the address.')}}} className='underline'>Copy URL</button></div></article>)}</div></section>
}
