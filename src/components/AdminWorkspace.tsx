'use client'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { youtubeId, videoSlug, validVideoDuration } from '@/lib/videoCmsValidation'
import AdminBookings from '@/components/AdminBookings'
import AdminSeo from '@/components/AdminSeo'
import AdminMedia from '@/components/AdminMedia'
import AdminEnquiries from '@/components/AdminEnquiries'
import AdminContentPreview from '@/components/AdminContentPreview'
import AdminTripPreview from '@/components/AdminTripPreview'
import AdminContentMediaPicker from '@/components/AdminContentMediaPicker'
import BlogTextEditor from '@/components/BlogTextEditor'
import BlogCoverUpload from '@/components/BlogCoverUpload'
import PublicationButton from '@/components/PublicationButton'
import { maldivesSites, viluMapEntry } from '@/lib/data/viluMap'
import { publishedMaldivesGuideSites } from '@/lib/data/maldivesGuides'
import { DIVE_FAQ_COUNT, validateForPublication } from '@/lib/contentPublishing'
import { tripSnapshot } from '@/lib/tripPublishing'

const sections = [['bookings','Bookings'],['enquiries','Diving enquiries'],['country','Countries'],['destination','Destinations'],['dive-site','Dive sites'],['activity','Activities'],['location','Locations'],['dive-trip','Dive trips'],['blog','Blog posts'],['video','YouTube videos'],['seo','SEO & Indexing'],['media','Media Library']] as const
type Kind = typeof sections[number][0]
type Draft = Record<string,string>
const common = ['titleEn','titleRu','slug','bodyEn','bodyRu','mediaUrl','seoEn','seoRu']
const extras: Record<string,string[]> = {country:['latitude','longitude'],destination:['country','latitude','longitude'], 'dive-site':['country','destination','depth','depthRu','current','currentRu','visibility','visibilityRu','boat','boatRu'],activity:['locationLabel'],location:['country','destination','activity'], 'dive-trip':['country','destination','activity','price','currency','capacity','dates','itinerary'],blog:['activity','country','destination','excerptEn','excerptRu','articleDate','tagsEn','tagsRu'],video:['youtubeUrl','activity','country','destination','thumbnailUrl','uploadDate','duration']}
const labels: Record<string,string> = {locationLabel:'Location field label (e.g. Hiking trail)',titleEn:'English title',titleRu:'Russian title',bodyEn:'English description / article',bodyRu:'Russian description / article',slug:'URL slug',mediaUrl:'Cover image URL',seoEn:'English SEO description',seoRu:'Russian SEO description',youtubeUrl:'YouTube URL'}
const diveGroups = [
 {title:'General information',fields:['titleEn','titleRu','country','destination','bodyEn','bodyRu']},
 {title:'Diving conditions',fields:['reefDepthMin','reefDepthMax','current','currentRu','visibility','visibilityRu','boat','boatRu']},
 {title:'SEO settings',fields:['slug','seoEn','seoRu']}
]
const diveLabels: Record<string,string> = {depth:'Chart depth (EN)',depthRu:'Chart depth (RU)',current:'Current (EN)',currentRu:'Current (RU)',visibility:'Visibility (EN)',visibilityRu:'Visibility (RU)',boat:'Boat journey (optional, EN)',boatRu:'Boat journey (optional, RU)',country:'Country',destination:'Destination'}
const tripGroups = [
 {title:'Trip overview',fields:['titleEn','titleRu','country','destination','bodyEn','bodyRu','nights','dives','capacity','dates']},
 {title:'Accommodation',fields:['stayType','stayName','stayLocation','stayEn','stayRu','rooms','mealsEn','mealsRu']},
 {title:'Package and pricing',fields:['currency','doublePrice','singlePrice','price','inclusionsEn','inclusionsRu','extrasEn','extrasRu','itinerary','itineraryRu','faqEn','faqRu']},
 {title:'SEO settings',fields:['slug','seoEn','seoRu']}
]
const tripLabels: Record<string,string> = {excerptEn:'Article excerpt (EN)',excerptRu:'Article excerpt (RU)',articleDate:'Article date (YYYY-MM-DD, e.g. 2026-12-23)',tagsEn:'Tags (EN, comma separated)',tagsRu:'Tags (RU, comma separated)',thumbnailUrl:'Custom thumbnail URL (optional)',stayType:'Accommodation type',stayName:'Property or boat name',stayLocation:'Island / town / departure port',stayEn:'Accommodation description (EN)',stayRu:'Accommodation description (RU)',rooms:'Rooms or cabins',nights:'Nights',dives:'Included dives',capacity:'Maximum guests',dates:'Travel dates / season',mealsEn:'Meal plan (EN)',mealsRu:'Meal plan (RU)',doublePrice:'Double / twin sharing price per person',singlePrice:'Single occupancy price per person',price:'Other / starting price per person',currency:'Currency (e.g. USD)',inclusionsEn:'Package inclusions (EN)',inclusionsRu:'Package inclusions (RU)',extrasEn:'Optional extras and rental prices (EN)',extrasRu:'Optional extras and rental prices (RU)',itinerary:'Itinerary (EN)',itineraryRu:'Itinerary (RU)',faqEn:'Frequently asked questions (EN)',faqRu:'Frequently asked questions (RU)',videoGallery:'Direct MP4 or WebM video URLs (one per line)'}
const longField = /body|itinerary|^stay(En|Ru)$|inclusions|extras|faq|videoGallery/
const input = 'w-full rounded-lg border border-white/20 bg-[#0b3045] p-3 text-white'
export default function AdminWorkspace() {
 const [section,setSection] = useState<Kind>('bookings')
 const [liveVideos,setLiveVideos]=useState<Draft[]|null>(null)
 const [rows,setRows] = useState<Draft[]>([])
 const [form,setForm] = useState<Draft|null>(null)
 const [busy,setBusy] = useState(false)
 const [publicationAction,setPublicationAction] = useState<'publish'|'unpublish'|null>(null)
 const [notice,setNotice] = useState('')
 const [readinessResult,setReadinessResult] = useState<{form: Draft; errors: string[]} | null>(null)
 const [importing,setImporting]=useState(false)
 const [importFeedback,setImportFeedback]=useState('')
 const [catalogError,setCatalogError]=useState('')
 const [search,setSearch] = useState('')
 const [sort,setSort] = useState('recent')
 const [preview,setPreview] = useState(false)
 const [mediaPicker,setMediaPicker] = useState<'cover'|'gallery'|'stayGallery'|null>(null)
 useEffect(()=>{let active=true;fetch('/api/dashboard/videos',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Video catalog unavailable');const data=await r.json();if(active)setLiveVideos(data)}).catch(()=>{if(active)setCatalogError('Unable to load video catalog. Use Refresh to retry.')});return()=>{active=false}},[])
 async function load() {
  setBusy(true)
  try {const r=await fetch('/api/dashboard/content',{cache:'no-store'}); if(!r.ok) throw Error('Unable to load drafts');setRows(await r.json());const v=await fetch('/api/dashboard/videos',{cache:'no-store'});if(v.ok){setLiveVideos(await v.json());setCatalogError('')}else setCatalogError('Unable to load video catalog. Use Refresh to retry.')}
  catch(e){setNotice(e instanceof Error?e.message:'Unable to load drafts')}
  finally{setBusy(false)}
 }
 async function importVideo(){
 if(!form||busy)return
 const url=form.youtubeUrl||''
 const id=youtubeId(url)
 if(!id){setImportFeedback('Enter a valid YouTube watch URL. Shorts links are not supported.');return}
 if(!form.youtubeId&&(liveVideos||[]).some(v=>v.youtubeId===id)){setImportFeedback('This video already exists in the catalog. Open its existing entry to edit it.');return}
 if(!window.confirm('Import YouTube metadata into this editor? Existing nonempty titles and descriptions will be preserved.'))return
 setImporting(true);setBusy(true);setImportFeedback('')
 try{
 const r=await fetch('/api/dashboard/videos/import',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})})
 const d=await r.json().catch(()=>null)
 if(!r.ok||!d)throw Error(d?.error||'Import failed.')
 setForm(old=>{if(!old||old.youtubeUrl!==url)return old;const ru=String(d.language).startsWith('ru');const titleEn=old.titleEn||(!ru?d.title:'');return {...old,titleEn,titleRu:old.titleRu||(ru?d.title:''),bodyEn:old.bodyEn||(!ru?d.description:''),bodyRu:old.bodyRu||(ru?d.description:''),slug:old.slug||videoSlug(titleEn||d.title)||id.toLowerCase(),uploadDate:d.uploadDate,duration:d.duration,thumbnailUrl:d.thumbnailUrl}})
 setImportFeedback('Metadata imported. Review language, descriptions and confirm the video is horizontal before publishing.')
 }catch(e){setImportFeedback(e instanceof Error?e.message:'Import failed')}finally{setImporting(false);setBusy(false)}
 }
 async function publish(status:'published'|'unpublished') {
 if(!form||busy)return
 const region=(form.country||'ocean').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')
 if(status==='published'){
 const required=[['youtubeUrl','YouTube link'],['titleEn','English title'],['titleRu','Russian title'],['bodyEn','English description'],['bodyRu','Russian description'],['slug','URL slug'],['uploadDate','Upload date'],['duration','Duration']]
 const missing=required.filter(([key])=>!form[key]?.trim()).map(([,label])=>label)
 if(missing.length){setNotice('Complete these fields: '+missing.join(', '));return}
 if(!youtubeId(form.youtubeUrl)){setNotice('Enter a valid YouTube watch link, not a Shorts link.');return}
 if(!validVideoDuration(form.duration)){setNotice('Choose a duration between 1 second and 8 hours.');return}
 if(!Number.isFinite(Date.parse(form.uploadDate))||Date.parse(form.uploadDate)>Date.now()){setNotice('Choose a valid upload date, today or earlier.');return}
 }
 if(!window.confirm(status==='published'?'Publish both language pages?':'Remove this video from public pages?'))return
 setBusy(true);setNotice('')
 try{const r=await fetch('/api/dashboard/videos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(status==='unpublished'?{youtubeId:form.youtubeId,status}:{...form,region,status})});const data=await r.json().catch(()=>null);if(!r.ok||!data?.success)throw Error(data?.error||'Publishing request failed (HTTP '+r.status+'). Please sign in again if your session expired.');setNotice(status==='published'?'Video published successfully':'Video unpublished');await load();setForm(null)}catch(e){setNotice(e instanceof Error?e.message:'Operation failed')}finally{setBusy(false)}
 }
 async function changePublication(action:'publish'|'unpublish') {
  if(!form?._id || busy || (section!=='blog' && section!=='dive-site' && section!=='dive-trip')) return
  if(!window.confirm(action==='publish'?'Save your changes and publish both language pages?':'Unpublish both language pages?'))return
  setPublicationAction(action);setBusy(true);setNotice('')
  try {
   const readiness=await fetch('/api/dashboard/publications',{cache:'no-store'});const settings=await readiness.json();if(!readiness.ok||!settings.available)throw Error('Publishing requires the isolated preview database lokawndr_content_preview.')
   if(action==='publish'){
    const saved=await fetch('/api/dashboard/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,kind:section,id:form._id})})
    const result=await saved.json();if(!saved.ok)throw Error(result.error||'Unable to save draft')
   }
   const response=await fetch('/api/dashboard/publications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:form._id,kind:section,action})})
   const result=await response.json();if(!response.ok)throw Error([result.error,...(result.details||[])].join('; '))
   setNotice(action==='publish'?'Published successfully: '+result.path:'Unpublished successfully');await load();setForm(null)
  }catch(error){setNotice(error instanceof Error?error.message:'Operation failed')}finally{setPublicationAction(null);setBusy(false)}
 }
 async function save(remove=false) {
  if(!form || busy) return
  if(remove && !window.confirm(form.publicationStatus==='unpublished'?'Delete this unpublished draft and its publication history? This cannot be undone.':'Delete this draft? This cannot be undone.')) return
  setBusy(true);setNotice('')
  try {
   const r=await fetch('/api/dashboard/content',{method:remove?'DELETE':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,kind:section,id:form._id})})
   const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to save')
   setForm(null);setNotice(remove?'Draft deleted':'Draft saved');await load()
  }catch(e){setNotice(e instanceof Error?e.message:'Operation failed')}
  finally{setBusy(false)}
 }
 function change(key:string,value:string) {
  if(!form)return
  if(key==='youtubeUrl')setImportFeedback('')
  const next={...form,[key]:value}
  if(key==='titleEn' && !form._id && !form.youtubeId && !form.viluMapNumber && (!form.slug || form.slug===slugify(form.titleEn||''))) next.slug=slugify(value)
  if(key==='youtubeUrl' && section==='video'){const id=youtubeId(value);if(id)next.thumbnailUrl='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}
  setForm(next)
 }
 function slugify(value:string){return videoSlug(value)}
 function field(key:string) {
 if(section==='blog'&&(key==='bodyEn'||key==='bodyRu'))return <BlogTextEditor key={key} label={labels[key]||key} value={form?.[key]||''} onChange={value=>change(key,value)} className={input}/>
 if(key==='mediaUrl'&&section==='blog')return <div key={key} className='space-y-2 sm:col-span-2'><label className='block text-sm'>Cover image URL<input className={input} value={form?.mediaUrl||''} onChange={e=>change('mediaUrl',e.target.value)}/></label><BlogCoverUpload disabled={busy} titleEn={form?.titleEn||''} titleRu={form?.titleRu||''} country={form?.country||''} destination={form?.destination||''} activity={form?.activity||''} onBusy={setBusy} onUploaded={url=>setForm(old=>old?{...old,mediaUrl:url}:old)}/><button type='button' className='rounded-lg border border-white/30 px-4 py-2' onClick={()=>setMediaPicker(mediaPicker==='cover'?null:'cover')}>{mediaPicker==='cover'?'Close media library':'Choose from media library'}</button>{mediaPicker==='cover'&&<AdminContentMediaPicker onSelect={url=>{change('mediaUrl',url);setMediaPicker(null)}}/>}</div>
 if(key==='reefDepthMin'||key==='reefDepthMax')return <label key={key} className='block text-sm'>{key==='reefDepthMin'?'Reef depth: top of reef (metres)':'Reef depth: bottom of reef (metres)'}<input type='number' min='0' step='any' inputMode='decimal' className={input} value={form?.[key]||''} onChange={e=>change(key,e.target.value)}/></label>
 if(key==='youtubeUrl'&&section==='video')return <div key={key} className='sm:col-span-2 space-y-2'><label className='block text-sm'>YouTube URL<input className={input} readOnly={!!form?.youtubeId||busy} value={form?.youtubeUrl||''} onChange={e=>change(key,e.target.value)}/></label><button type='button' disabled={busy||!form?.youtubeUrl} onClick={()=>void importVideo()} className='rounded-lg border border-cyan-200 px-4 py-2 font-semibold text-cyan-100'>{importing?'Importing metadata…':'Import YouTube metadata'}</button>{importFeedback&&<p role='status' className='rounded-lg bg-white/10 p-3 text-sm'>{importFeedback}</p>}<p className='text-xs text-slate-300'>Use a public horizontal video from the LokaWndr channel. Shorts links are not supported. Import does not publish the video. Russian translation must be reviewed manually.</p></div>
 if(key==='uploadDate')return <label key={key} className='block text-sm'>Upload date<input type='date' className={input+' [color-scheme:dark]'} max={new Date().toISOString().slice(0,10)} value={(form?.uploadDate||'').slice(0,10)} onChange={e=>change(key,e.target.value)} onClick={e=>{try{e.currentTarget.showPicker?.()}catch{}}}/></label>
 if(key==='duration'){
 const m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(form?.duration||'')
 const total=Number(m?.[1]||0)*3600+Number(m?.[2]||0)*60+Number(m?.[3]||0)
 const parts=[Math.floor(total/3600),Math.floor(total/60)%60,total%60]
 return <fieldset key={key} className='space-y-1'><legend className='text-sm'>Video duration</legend><div className='grid grid-cols-3 gap-2'>{['Hours','Minutes','Seconds'].map((label,i)=><label key={label} className='text-xs'>{label}<select className={input} value={parts[i]} onChange={e=>{const next=[...parts];next[i]=Number(e.target.value);change(key,'PT'+next[0]+'H'+next[1]+'M'+next[2]+'S')}}>{Array.from({length:i===0?9:60},(_,n)=><option key={n} value={n}>{String(n).padStart(2,'0')}</option>)}</select></label>)}</div></fieldset>
 }
 return <label key={key} className={'block text-sm '+(longField.test(key)?'sm:col-span-2':'')}>{tripLabels[key]||diveLabels[key]||labels[key]||key}{key==='stayType'?<select className={input} value={form?.[key]||''} onChange={e=>change(key,e.target.value)}><option value=''>Choose accommodation type</option>{[['local-island','Local island'],['resort-island','Resort island'],['mainland','Mainland'],['liveaboard','Liveaboard / safari boat'],['other','Other']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:longField.test(key)?<textarea rows={6} className={input} value={form?.[key]||''} onChange={e=>change(key,e.target.value)}/>:<input readOnly={(!!form?.youtubeId&&(key==='slug'||key==='youtubeUrl'))||(section==='dive-site'&&key==='slug'&&!!form?.viluMapNumber)} required={key==='titleEn'||key==='slug'} className={input} value={form?.[key]||''} onChange={e=>change(key,e.target.value)}/>}</label>}
 const gallery=(form?.gallery||form?.mediaUrl||'').split('\n').filter(Boolean)
 function updateGallery(items:string[],cover?:string){if(form)setForm({...form,gallery:items.join('\n'),mediaUrl:cover??(items.includes(form.mediaUrl)?form.mediaUrl:items[0]||'')})}
 function tripGallery(key:string,coverKey:string,title:string) {
  if(!form)return null
  const items=(form[key]||'').split('\n').filter(Boolean)
  const pending=key+'Pending'
  function update(next:string[],cover?:string){setForm(old=>old?{...old,[key]:next.join('\n'),[coverKey]:cover??(next.includes(old[coverKey])?old[coverKey]:next[0]||'')}:old)}
  return <fieldset className='space-y-3 rounded-xl border border-white/15 p-4 sm:col-span-2'><legend className='px-2 font-semibold'>{title}</legend>
  <p className='text-sm text-slate-300'>Use HTTPS image URLs or existing website image paths.</p>
  <button type='button' className='rounded-lg border border-white/30 px-4 py-2' onClick={()=>setMediaPicker(mediaPicker===key?null:key as 'gallery'|'stayGallery')}>{mediaPicker===key?'Close media library':'Choose from media library'}</button>{mediaPicker===key&&<AdminContentMediaPicker onSelect={url=>{if(!items.includes(url))update([...items,url]);setMediaPicker(null)}}/>}
  <div className='grid gap-3 sm:grid-cols-2'>{items.map((url,i)=><div key={i} className='min-w-0 space-y-2 rounded-lg border border-white/15 p-2'>{(/^https:\/\/[^\s]+$/.test(url)||/^\/(?!\/)[^\s]+$/.test(url))&&<Image src={url} width={480} height={270} unoptimized={url.startsWith('https://')} alt={title+' '+(i+1)} loading='lazy' referrerPolicy='no-referrer' className='aspect-video w-full rounded object-cover'/>}<p className='break-all text-xs'>{url}</p><div className='flex flex-wrap gap-3 text-sm'><button type='button' onClick={()=>update(items,url)}>{(form[coverKey]||items[0])===url?'Cover selected':'Set cover'}</button><button type='button' disabled={i===0} onClick={()=>{const a=[...items];[a[i-1],a[i]]=[a[i],a[i-1]];update(a)}}>Up</button><button type='button' disabled={i===items.length-1} onClick={()=>{const a=[...items];[a[i+1],a[i]]=[a[i],a[i+1]];update(a)}}>Down</button><button type='button' onClick={()=>update(items.filter((_,j)=>j!==i))} className='text-red-200'>Remove</button></div></div>)}</div>
  <label className='block text-sm'>Add photo URL<input className={input} value={form[pending]||''} onChange={e=>change(pending,e.target.value)}/></label><button type='button' disabled={!form[pending]?.trim()} className='rounded-lg border border-white/30 px-4 py-2' onClick={()=>{const url=form[pending].trim();if(!/^https:\/\/[^\s]+$/.test(url)&&!/^\/(?!\/)[^\s]+$/.test(url)){setNotice('Enter an HTTPS URL or local image path');return}setForm({...form,[pending]:'',[key]:[...items,url].join('\n'),[coverKey]:form[coverKey]||url})}}>Add photo</button></fieldset>
 }
 return <div className='mt-8 grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]'>
 <nav aria-label='Admin sections' className='flex flex-wrap gap-2 self-start rounded-xl border border-white/15 p-3 lg:flex-col'>
 {sections.map(([id,label])=><button key={id} disabled={busy} aria-current={section===id?'page':undefined} className={'rounded-lg px-4 py-3 text-left text-sm '+(section===id?'bg-cyan-100 font-semibold text-[#062536]':'hover:bg-white/10')} onClick={()=>{if(form&&!window.confirm('Discard unsaved editor changes?'))return;setSection(id);setForm(null);setNotice('');setSearch('');setPreview(false);if(id!=='bookings'&&id!=='seo'&&id!=='media'&&id!=='enquiries')void load()}}>{label}{id!=='bookings'&&id!=='seo'&&id!=='media'&&id!=='enquiries'&&<span className='ml-2 text-xs opacity-70'>{id==='video'?(liveVideos===null?'…':liveVideos.filter(v=>v.status==='published').length):rows.filter(r=>r.kind===id).length}</span>}</button>)}
 </nav>
 <div className='min-w-0'>
 {section==='bookings'?<AdminBookings/>:section==='enquiries'?<AdminEnquiries/>:section==='seo'?<AdminSeo/>:section==='media'?<AdminMedia/>:<section className='space-y-4'>
 <div className='flex flex-wrap items-center justify-between gap-3'><h2 className='text-2xl font-bold'>{sections.find(s=>s[0]===section)?.[1]}</h2><button disabled={busy||!!form} onClick={()=>{setReadinessResult(null);setForm({});setImportFeedback('');setPreview(false)}} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536]'>New draft</button></div>
 <p className='rounded-lg border border-cyan-200/30 p-3 text-sm text-cyan-100'>{section==='video'?'Save a draft privately or explicitly publish both languages.':'Draft workspace: saving here does not publish or change existing public pages.'}</p>
 {!form&&<div className='flex flex-wrap gap-3'><input aria-label='Search drafts' placeholder='Search title, slug or destination' className={input+' flex-1'} value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label='Sort drafts' className='rounded-lg bg-[#0b3045] p-3' value={sort} onChange={e=>setSort(e.target.value)}><option value='recent'>Recently updated</option><option value='title'>Title A–Z</option></select><button type='button' disabled={busy} onClick={()=>void load()}>Refresh</button></div>}
 {notice&&<p role='status' className='rounded-lg bg-white/10 p-3'>{notice}</p>}
 {form&&<div className='flex flex-wrap gap-3 text-sm'><span>{form.titleEn?'✓':'○'} English title</span><span>{form.titleRu?'✓':'○'} Russian title</span><span>{form.bodyEn?'✓':'○'} English description</span><span>{form.bodyRu?'✓':'○'} Russian description</span><button type='button' onClick={()=>setPreview(!preview)} className='underline'>{preview?'Hide':'Show'} {section==='blog'||section==='dive-site'||section==='dive-trip'?'template preview':'draft summary'}</button></div>}
 {form&&preview&&(section==='blog'||section==='dive-site')&&<div className='space-y-4'><AdminContentPreview kind={section} draft={form} locale='en'/><AdminContentPreview kind={section} draft={form} locale='ru'/></div>}
 {form&&preview&&section==='dive-trip'&&<div className='space-y-4'><AdminTripPreview draft={form} locale='en'/><AdminTripPreview draft={form} locale='ru'/></div>}
 {form&&preview&&section!=='blog'&&section!=='dive-site'&&section!=='dive-trip'&&<div className='space-y-3 rounded-xl border border-white/20 p-4'><p className='text-xs uppercase text-cyan-200'>Draft summary — not a public page preview</p><h3 className='text-xl font-bold'>{form.titleEn||'Untitled'}</h3><p className='whitespace-pre-wrap'>{form.bodyEn}</p><h3 className='text-xl font-bold'>{form.titleRu}</h3><p className='whitespace-pre-wrap'>{form.bodyRu}</p><p>{form.country} {form.destination}</p><p>{form.slug}</p></div>}
 {form&&section==='video'&&youtubeId(form.youtubeUrl||'')&&<div className='max-w-xl space-y-2'><p className='text-sm text-cyan-200'>YouTube preview</p><iframe title='Video preview' className='aspect-video w-full rounded-xl' src={'https://www.youtube-nocookie.com/embed/'+youtubeId(form.youtubeUrl||'')} allowFullScreen/></div>}
 {!form&&section==='video'&&<div className='space-y-2'><h3 className='font-bold'>Public video catalog</h3>{catalogError&&<p role='alert' className='text-amber-200'>{catalogError}</p>}{(liveVideos||[]).filter(v=>[v.titleEn,v.titleRu,v.slug].join(' ').toLowerCase().includes(search.toLowerCase())).map(v=><button key={v.youtubeId} className='block w-full rounded-xl border border-white/15 p-4 text-left' onClick={()=>{const { _id:ignored,...rest}=v;void ignored;setForm({...rest,country:v.region});setImportFeedback('');setPreview(false)}}><strong>{v.titleEn}</strong><span className='ml-3 text-sm text-cyan-200'>{v.status}</span></button>)}</div>}
 {form&&section==='video'&&form.status==='published'&&form.slug&&<div className='flex flex-wrap gap-3 rounded-lg border border-white/20 p-3'>{['','ru/'].map(lang=>{const url='https://lokawndr.com/'+lang+'videos/'+encodeURIComponent(form.slug);return <div key={lang} className='flex flex-wrap gap-2 text-sm'><a href={url} target='_blank' rel='noreferrer' className='underline'>{lang?'Russian':'English'} public page</a><button type='button' className='underline' onClick={()=>void navigator.clipboard.writeText(url).then(()=>setNotice('URL copied')).catch(()=>setNotice('Unable to copy. Open the public page and copy its address.'))}>Copy URL</button></div>})}<a href='https://search.google.com/search-console' target='_blank' rel='noreferrer' className='text-sm underline'>Search Console</a></div>}
 {form&&section==='blog'&&<p className='rounded-lg border border-white/15 p-3 text-sm text-slate-200'>Write paragraphs separated by a blank line. For headings start a paragraph with ## or ###; for a list start each line with -; for a quote start each line with &gt;. The template preview shows these blocks. Save a draft to keep your work.</p>}
 {form?<form className='grid gap-4 rounded-xl border border-white/15 p-4 sm:grid-cols-2' onSubmit={e=>{e.preventDefault();void save()}}>
 {section==='dive-trip'?<>{tripGroups.slice(0,2).map(group=><fieldset key={group.title} className='grid gap-4 rounded-xl border border-white/15 p-4 sm:col-span-2 sm:grid-cols-2'><legend className='px-2 font-semibold'>{group.title}</legend>{group.fields.map(field)}</fieldset>)}{tripGallery('stayGallery','stayCover','Accommodation photo gallery')}{tripGallery('gallery','mediaUrl','Diving photo gallery')}<div className='sm:col-span-2'>{field('videoGallery')}</div>{tripGroups.slice(2).map(group=><fieldset key={group.title} className='grid gap-4 rounded-xl border border-white/15 p-4 sm:col-span-2 sm:grid-cols-2'><legend className='px-2 font-semibold'>{group.title}</legend>{group.fields.map(field)}</fieldset>)}</>:section==='dive-site'?<>
 <label className='block text-sm sm:col-span-2'>Vilu Reef map entry (optional)<select className={input} value={form.viluMapNumber||''} disabled={form.publicationStatus==='published'||form.publicationStatus==='unpublished'} onChange={e=>{const entry=viluMapEntry(e.target.value);setForm({...form,viluMapNumber:e.target.value,...(entry?{titleEn:entry.name,slug:entry.slug,country:'Maldives',destination:'Dhaalu Atoll'}:{})})}}><option value=''>No map marker</option>{maldivesSites.map(([name],i)=>{const staticGuide=publishedMaldivesGuideSites.some(site=>site.name===name);const other=rows.find(row=>row.kind==='dive-site'&&row._id!==form._id&&row.viluMapNumber===String(i+1)&&(row.publicationStatus==='published'||row.publicationStatus==='unpublished'));return <option key={name} value={String(i+1)} disabled={staticGuide||!!other}>{i+1}. {name}{staticGuide?' (already published)':other?' (reserved by another guide)':''}</option>})}</select><span className='mt-1 block text-xs text-slate-300'>Choose an available numbered marker to connect this guide to the Vilu Reef map. Published and unpublished guides reserve their marker; existing guides cannot be overwritten.</span></label>
 {diveGroups.slice(0,2).map(group=><fieldset key={group.title} className='grid gap-4 rounded-xl border border-white/15 p-4 sm:col-span-2 sm:grid-cols-2'><legend className='px-2 font-semibold'>{group.title}</legend>{group.fields.map(field)}{group.title==='Diving conditions'&&(form.depth||form.depthRu)&&<p className='text-sm text-slate-300 sm:col-span-2'>Previous depth: {form.depth||'—'} / {form.depthRu||'—'}. Enter the top and bottom depths above to replace it in the preview.</p>}</fieldset>)}
 <fieldset className='space-y-3 rounded-xl border border-white/15 p-4 sm:col-span-2'><legend className='px-2 font-semibold'>Photo gallery</legend>
 <p className='text-sm text-slate-300'>Choose images from your media library or add image URLs. Select a cover and arrange the gallery.</p>
 <button type='button' className='rounded-lg border border-white/30 px-4 py-2' onClick={()=>setMediaPicker(mediaPicker==='gallery'?null:'gallery')}>{mediaPicker==='gallery'?'Close media library':'Choose from media library'}</button>
 {mediaPicker==='gallery'&&<AdminContentMediaPicker existingUrls={gallery} onAddSelected={urls=>{updateGallery([...gallery,...urls.filter(url=>!gallery.includes(url))]);setMediaPicker(null)}}/>}
 {gallery.map((url,i)=><div key={i} className='flex flex-wrap items-center gap-2 rounded-lg border border-white/15 p-2'><input aria-label={'Photo '+(i+1)+' URL'} className={input} value={url} onChange={e=>{const items=[...gallery];items[i]=e.target.value;updateGallery(items,form.mediaUrl===url?e.target.value:undefined)}}/><button type='button' onClick={()=>updateGallery(gallery,url)} className='rounded border border-white/30 px-2 py-1'>{(form.mediaUrl||gallery[0])===url?'Cover selected':'Set cover'}</button><button type='button' disabled={i===0} onClick={()=>{const a=[...gallery];[a[i-1],a[i]]=[a[i],a[i-1]];updateGallery(a)}}>Move up</button><button type='button' disabled={i===gallery.length-1} onClick={()=>{const a=[...gallery];[a[i+1],a[i]]=[a[i],a[i+1]];updateGallery(a)}}>Move down</button><button type='button' onClick={()=>updateGallery(gallery.filter((_,j)=>i!==j))} className='text-red-200'>Remove</button></div>)}
 <label className='block text-sm'>Add photo URL<input className={input} placeholder='https://… or /images/…' value={form.newPhoto||''} onChange={e=>change('newPhoto',e.target.value)}/></label>
 <button type='button' disabled={!form.newPhoto?.trim()} className='rounded-lg border border-white/30 px-4 py-2' onClick={()=>{const a=[...gallery,form.newPhoto.trim()];setForm({...form,newPhoto:'',gallery:a.join('\n'),mediaUrl:form.mediaUrl||a[0]})}}>Add photo</button>
 </fieldset>
 <fieldset className='space-y-4 rounded-xl border border-white/15 p-4 sm:col-span-2'><legend className='px-2 font-semibold'>Dive planning questions (optional)</legend>
 <p className='text-sm text-slate-300'>Add up to three questions and answers in both languages. Complete all four fields for each question before publishing.</p>
 {Array.from({length:DIVE_FAQ_COUNT},(_,index)=><div key={index} className='grid gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-2'><h3 className='font-semibold sm:col-span-2'>Question {index+1}</h3>{(['En','Ru'] as const).map(language=><div key={language} className='space-y-3'><label className='block text-sm'>Question ({language==='En'?'English':'Russian'})<input className={input} value={form[`faq${index+1}Question${language}`]||''} onChange={e=>change(`faq${index+1}Question${language}`,e.target.value)}/></label><label className='block text-sm'>Answer ({language==='En'?'English':'Russian'})<textarea rows={3} className={input} value={form[`faq${index+1}Answer${language}`]||''} onChange={e=>change(`faq${index+1}Answer${language}`,e.target.value)}/></label></div>)}</div>)}
 </fieldset>
 {diveGroups.slice(2).map(group=><fieldset key={group.title} className='grid gap-4 rounded-xl border border-white/15 p-4 sm:col-span-2 sm:grid-cols-2'><legend className='px-2 font-semibold'>{group.title}</legend>{group.fields.map(field)}</fieldset>)}
 </>: (section==='video'?['youtubeUrl','titleEn','titleRu','slug','bodyEn','bodyRu','country','uploadDate','duration']: [...common,...(extras[section]||[])]).map(field)}

 <div className='flex flex-wrap gap-2 sm:col-span-2'>{publicationAction&&<p role='status' aria-live='polite' className='w-full text-sm text-cyan-100'>{publicationAction==='publish'?'Publishing both language pages. Please wait…':'Unpublishing both language pages. Please wait…'}</p>}{(section==='blog'||section==='dive-site'||section==='dive-trip')&&form._id&&<><PublicationButton action='publish' pending={publicationAction==='publish'} disabled={busy||!!publicationAction} onClick={()=>void changePublication('publish')}/><PublicationButton action='unpublish' pending={publicationAction==='unpublish'} disabled={busy||!!publicationAction||form.publicationStatus!=='published'} onClick={()=>void changePublication('unpublish')}/></>}{(section==='blog'||section==='dive-site'||section==='dive-trip')&&<button type='button' disabled={busy} onClick={()=>{const errors=section==='dive-trip'?tripSnapshot(form).errors:validateForPublication(section,form);setReadinessResult({form,errors})}} className='rounded-lg border border-cyan-200 px-4 py-2'>Check publishing readiness</button>}{readinessResult?.form===form&&<div role='status' aria-live='polite' className='w-full rounded-lg bg-white/10 p-3 text-sm'>{readinessResult.errors.length?<><p className='font-semibold'>Before publishing, please fix:</p><ul className='ml-5 list-disc'>{readinessResult.errors.map((error,index)=><li key={index}>{error}</li>)}</ul></>:<p>All required fields are complete. Save the draft, then publish when ready.</p>}</div>}<button disabled={busy} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536]'>Save draft</button>{section==='video'&&<><button type='button' disabled={busy} onClick={()=>void publish('published')} className='rounded-lg bg-emerald-700 px-4 py-2 font-semibold'>Publish / update</button><button type='button' disabled={busy||form.status!=='published'||!form.youtubeId} onClick={()=>void publish('unpublished')} className='rounded-lg border border-white/30 px-4 py-2'>Unpublish</button><p className='w-full text-xs text-slate-300'>Choose the upload date and video duration. Both language titles and descriptions are required to publish. Save a draft to retain editor changes.</p></>}<button type='button' disabled={busy} onClick={()=>setForm(null)} className='rounded-lg border border-white/30 px-4 py-2'>Close</button>{form._id&&<button type='button' disabled={busy||form.publicationStatus==='published'} title={form.publicationStatus==='published'?'Unpublish before deleting.':''} onClick={()=>void save(true)} className='rounded-lg border border-red-400 px-4 py-2 text-red-200'>Delete draft</button>}{form.publicationStatus==='published'&&<p className='w-full text-xs text-slate-300'>Unpublish this content before deleting it.</p>}{form.publicationStatus==='unpublished'&&<p className='w-full text-xs text-slate-300'>Deleting this unpublished draft also removes its publication history.</p>}</div>
 </form>:<div className='space-y-2'>{busy?<p>Loading…</p>:rows.filter(r=>r.kind===section&&[r.titleEn,r.titleRu,r.slug,r.country,r.destination].join(' ').toLowerCase().includes(search.toLowerCase())).sort((a,b)=>sort==='title'?(a.titleEn||'').localeCompare(b.titleEn||''):0).map(r=><div key={r._id} className='flex flex-wrap items-center gap-3 rounded-xl border border-white/15 p-4'><button onClick={()=>{setReadinessResult(null);setForm(r);setPreview(false)}} className='flex-1 text-left'><strong>{r.titleEn}</strong><span className='ml-3 text-sm text-slate-300'>{r.slug} · {r.publicationStatus==='published'?'Published':r.publicationStatus==='unpublished'?'Unpublished':'Draft'} · {r.titleRu&&r.bodyRu?'RU ready':'RU incomplete'}</span></button><button type='button' onClick={()=>{const copy:Draft={...r,titleEn:r.titleEn+' (copy)',slug:r.slug+'-copy'};delete copy._id;delete copy.publicationStatus;delete copy.viluMapNumber;setReadinessResult(null);setForm(copy);setPreview(false)}} className='rounded border border-white/30 px-3 py-1'>Duplicate</button></div>)}</div>}
 </section>}
 </div></div>
}

