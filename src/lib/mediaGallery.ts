import 'server-only'
import { bookingDb } from '@/lib/adminBookings'
export const galleryPages=['/destinations/maldives/bandidhoo-giri'] as const
export function validGalleryPage(page:unknown):page is typeof galleryPages[number]{return typeof page==='string'&&galleryPages.some(p=>p===page)}
export type GalleryPhoto={url:string;altEn:string;altRu:string}
export async function readGallery(page:string){
 const row=await (await bookingDb()).collection('media_galleries').findOne({page})
 return {ids:(row?.ids||[]) as string[],photos:(row?.photos||[]) as GalleryPhoto[],coverId:String(row?.coverId||''),cover:(row?.cover||null) as GalleryPhoto|null}
}
