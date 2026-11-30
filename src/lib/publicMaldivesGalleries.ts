import 'server-only'
import { galleryTargets, originalPhotos, readGallery, type GalleryPhoto } from '@/lib/mediaGallery'
export type PublicGalleryMap = Record<string,{cover:GalleryPhoto|null;photos:GalleryPhoto[]}>
export async function publicMaldivesGalleries():Promise<PublicGalleryMap>{
 const targets=galleryTargets.filter(t=>t.country==='Maldives')
 return Object.fromEntries(await Promise.all(targets.map(async t=>{
  const originals=originalPhotos(t.page)
  const gallery=await readGallery(t.page).catch(()=>({cover:originals[0]||null,photos:originals}))
  return [t.name,{cover:gallery.cover,photos:gallery.photos}] as const
 })))
}
