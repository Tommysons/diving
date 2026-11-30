import 'server-only'
import { galleryTargets, originalPhotos, readGallery, type GalleryPhoto } from '@/lib/mediaGallery'
export type PublicGalleryMap = Record<string,{cover:GalleryPhoto|null;photos:GalleryPhoto[]}>
export async function publicMaldivesGalleries(country='Maldives'):Promise<PublicGalleryMap>{
 const targets=galleryTargets.filter(t=>t.country===country)
 return Object.fromEntries(await Promise.all(targets.map(async t=>{
  const originals=originalPhotos(t.page)
  const gallery=await readGallery(t.page).catch(()=>({cover:originals[0]||null,photos:originals}))
  return [country==='Thailand'?t.page.split('/').pop()!:t.name,{cover:gallery.cover,photos:gallery.photos}] as const
 })))
}
