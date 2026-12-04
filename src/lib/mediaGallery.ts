import 'server-only'
import { bookingDb } from '@/lib/adminBookings'
import { ObjectId } from 'mongodb'
import { publishedDiveSites } from '@/lib/data/diveSites'
import { publishedMaldivesGuideSites } from '@/lib/data/maldivesGuides'
export type GalleryPhoto={url:string;altEn:string;altRu:string}
const maldivesPhotos:Record<string,string[]>={'azmee-corner':['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>'/images/dive-sites/azmee-corner/'+n+'.webp'),'velavaru-kandu':['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>'/images/dive-sites/velavaru-kandu/'+n+'.webp'),'kermit-corner':['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>'/images/dive-sites/kermit-corner/'+n+'.webp'),'napoleon-reef':['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>'/images/dive-sites/napoleon-reef/'+n+'.webp'),'udhdhoo-reef':[1,2,3,4,5].map(n=>'/images/dive-sites/udhdhoo/reef-'+n+'.webp'),'wella-giri':[2,4,7,6,1].map(n=>'/images/dive-sites/wella-giri/'+n+'.png'),'bandidhoo-giri':['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>'/images/dive-sites/bandidhoo-giri/'+n+'.webp'),'yuki-reef':[4,1,2,3,5].map(n=>'/images/dive-sites/yuki-reef/'+n+'.webp'),'lhohi-caves':[2,7,4,5,3].map(n=>'/images/dive-sites/lhohi-caves/'+n+'.png')}
export const galleryTargets=[
 ...publishedMaldivesGuideSites.map(s=>({page:'/destinations/maldives/'+s.slug,name:s.name,country:'Maldives',destination:'Dhaalu Atoll',activity:'Scuba diving',urls:maldivesPhotos[s.slug]||[],cover:s.slug in maldivesPhotos?maldivesPhotos[s.slug][0]:''})),
 ...publishedDiveSites.map(s=>({page:'/divesites/'+s.slug,name:s.name,country:'Thailand',destination:'Koh Tao',activity:'Scuba diving',urls:[...new Set([s.imageUrl,...(s.extraImages||[]).filter(src=>/\.(webp|jpg|jpeg|png)$/i.test(src)&&!src.includes('-map.'))].filter((x):x is string=>Boolean(x)))],cover:s.imageUrl||''}))
]
export function validGalleryPage(page:unknown):page is string{return typeof page==='string'&&galleryTargets.some(p=>p.page===page)}
export function originalPhotos(page:string){const target=galleryTargets.find(t=>t.page===page);return (target?.urls||[]).map((url,i)=>({id:page.endsWith('/bandidhoo-giri')?'original-'+['cover','gallery-1','gallery-2','gallery-3','gallery-4'][i]:'original-'+i,url,altEn:target?.name+' underwater photograph',altRu:'Подводная фотография '+target?.name}))}
export async function readGallery(page:string){
 const originals=originalPhotos(page)
 const db=await bookingDb()
 const row=await db.collection('media_galleries').findOne({page})
 const ids=(row?.ids||[]) as string[],photos=(row?.photos||[]) as GalleryPhoto[]
 const objectIds=ids.filter(id=>/^[a-f0-9]{24}$/.test(id)).map(id=>new ObjectId(id))
 const media=objectIds.length?await db.collection('media_library').find({_id:{$in:objectIds}}).toArray():[]
 const resolved=photos.map((photo,i)=>{const item=media.find(m=>String(m._id)===ids[i]);return item?{url:photo.url,altEn:String(item.altEn||photo.altEn),altRu:String(item.altRu||photo.altRu)}:photo})
 if(row?.fullGallery===true){const coverId=String(row.coverId||'');return {ids,photos:resolved,coverId,cover:resolved[ids.indexOf(coverId)]||(row.cover||null) as GalleryPhoto|null,originalPhotos:originals,published:true}}
 const coverId=String(row?.coverId||originals[0]?.id||'')
 const combined=[...originals,...resolved]
 const combinedIds=[...originals.map(p=>p.id),...ids]
 return {ids:combinedIds,photos:combined,coverId,cover:combined[combinedIds.indexOf(coverId)]||(row?.cover||originals[0]||null) as GalleryPhoto|null,originalPhotos:originals,published:!!row}
}
