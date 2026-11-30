import 'server-only'
import { bookingDb } from '@/lib/adminBookings'
export const galleryPages=['/destinations/maldives/bandidhoo-giri'] as const
export function validGalleryPage(page:unknown):page is typeof galleryPages[number]{return typeof page==='string'&&galleryPages.some(p=>p===page)}
export type GalleryPhoto={url:string;altEn:string;altRu:string}
export const originalPhotos=['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>({id:'original-'+n,url:'/images/dive-sites/bandidhoo-giri/'+n+'.webp',altEn:'Bandidhoo Giri underwater photograph',altRu:'Подводная фотография Бандидху Гири'}))
export async function readGallery(page:string){
 const row=await (await bookingDb()).collection('media_galleries').findOne({page})
 const ids=(row?.ids||[]) as string[],photos=(row?.photos||[]) as GalleryPhoto[]
 if(row?.fullGallery===true)return {ids,photos,coverId:String(row.coverId||''),cover:(row.cover||null) as GalleryPhoto|null,originalPhotos}
 return {ids:[...originalPhotos.map(p=>p.id),...ids],photos:[...originalPhotos,...photos],coverId:String(row?.coverId||originalPhotos[0].id),cover:(row?.cover||originalPhotos[0]) as GalleryPhoto,originalPhotos}
}
