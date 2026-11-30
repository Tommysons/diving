'use client'
import {useEffect,useState} from 'react'
type Media={_id:string;name:string;url:string;country:string;destination:string;activity:string;altEn:string;altRu:string;bytes:number}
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
 const [items,setItems]=useState<Media[]>([])
 const [form,setForm]=useState<Record<string,string>>({})
 const [file,setFile]=useState<File|null>(null)
 const [search,setSearch]=useState('')
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 async function load(){try{const r=await fetch('/api/dashboard/media',{cache:'no-store'});if(!r.ok)throw Error('Unable to load media library');setItems(await r.json())}catch(e){setNotice(e instanceof Error?e.message:'Loading failed')}}
 useEffect(()=>{void load()},[])
 async function upload(){
 if(!file||busy)return
 if(!form.name?.trim()||!form.altEn?.trim()||!form.altRu?.trim()){setNotice('Complete image name and both alternative texts.');return}
 if(!window.confirm('Upload this photograph to public storage? Anyone with its URL can view it.'))return
 setBusy(true);setNotice('Optimizing image…')
 try{
 const blob=await optimize(file)
 const data=new FormData();data.append('image',blob,'image.webp');fields.forEach(k=>data.append(k,form[k]||''))
 setNotice('Uploading image…')
 const r=await fetch('/api/dashboard/media',{method:'POST',body:data})
 const row=await r.json().catch(()=>null)
 if(!r.ok||!row)throw Error(row?.error||'Upload failed')
 setItems(old=>[row,...old]);setFile(null);setForm({});setNotice('Image uploaded successfully. Optimized size: '+Math.round(row.bytes/1024)+' KB.')
 }catch(e){setNotice(e instanceof Error?e.message:'Upload failed')}finally{setBusy(false)}
 }
 const visible=items.filter(x=>fields.some(k=>(x[k]||'').toLowerCase().includes(search.toLowerCase())))
 return <section className='space-y-5'><h2 className='text-2xl font-bold'>Media Library</h2><p className='text-sm text-slate-300'>Upload public website photos. Originals stay on your device; optimized WebP images are stored in Blob. Keep a separate backup of your originals.</p>
 <fieldset disabled={busy} className='space-y-3 rounded-xl border border-white/20 p-4'><legend className='px-2 font-semibold'>Upload photograph</legend>
 <label className='block text-sm'>Choose image<input key={file?'selected':'empty'} type='file' accept='image/jpeg,image/png,image/webp' className={input} onChange={e=>{const f=e.target.files?.[0]||null;setFile(f);if(f)setForm(old=>({...old,name:f.name.replace(/\.[^.]+$/,'')}))}}/></label>
 <div className='grid gap-3 sm:grid-cols-2'>{fields.map((k,i)=><label className='block text-sm' key={k}>{labels[i]}<input className={input} maxLength={300} value={form[k]||''} onChange={e=>setForm(old=>({...old,[k]:e.target.value}))}/></label>)}</div>
 <button type='button' disabled={!file||busy} onClick={()=>void upload()} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536] disabled:opacity-50'>{busy?'Processing…':'Optimize and upload'}</button></fieldset>
 {notice&&<p role='status' className='rounded-lg bg-white/10 p-3'>{notice}</p>}
 <div className='flex gap-2'><input className={input} aria-label='Search media' placeholder='Search name, country, destination or activity' value={search} onChange={e=>setSearch(e.target.value)}/><button onClick={()=>void load()} disabled={busy}>Refresh</button></div>
 <p className='text-sm'>{visible.length} images shown</p>
 <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>{visible.map(x=><article key={x._id} className='min-w-0 space-y-2 rounded-xl border border-white/20 p-3'><img src={x.url} alt={x.altEn} loading='lazy' className='aspect-video w-full rounded-lg object-cover unoptimized'/><h3 className='break-words font-semibold'>{x.name}</h3><p className='text-xs'>{[x.country,x.destination,x.activity].filter(Boolean).join(' · ')} · {Math.round(x.bytes/1024)} KB</p><p className='break-words text-sm'>{x.altEn}</p><p className='break-words text-sm'>{x.altRu}</p><div className='flex gap-3 text-sm'><a href={x.url} target='_blank' rel='noreferrer' className='underline'>View image</a><button onClick={async()=>{try{await navigator.clipboard.writeText(x.url);setNotice('Image URL copied. Paste it into a CMS image field.')}catch{setNotice('Copy failed. Open image and copy the address.')}}} className='underline'>Copy URL</button></div></article>)}</div></section>
}
