import { isContentImageUrl, type ContentDraft } from './contentPublishing.ts'

const text = (draft: ContentDraft, key: string) => typeof draft[key] === 'string' ? (draft[key] as string).trim() : ''
const images = (draft: ContentDraft, key: string) => text(draft, key).split('\n').map(url => url.trim()).filter(Boolean)

/** Allow direct video files only; avoid arbitrary embeds and unsafe URL schemes. */
export function isTripVideoUrl(value: string): boolean {
 try {
  if (!value || /[\s\\]/.test(value) || value.startsWith('//')) return false
  if (value.startsWith('/')) return /^\/[^?#]*\.(mp4|webm)(?:\?[^#]*)?$/i.test(value)
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password && /\.(mp4|webm)$/i.test(url.pathname)
 } catch { return false }
}

/** Validates a trip before producing an independent public snapshot. */
export function tripSnapshot(draft: ContentDraft) {
 const errors: string[] = []
 for (const [key, label] of [['titleEn','English title'],['titleRu','Russian title'],['bodyEn','English description'],['bodyRu','Russian description'],['seoEn','English SEO description'],['seoRu','Russian SEO description'],['country','Country'],['destination','Destination']] as const) if (!text(draft,key)) errors.push(label+' is required')
 const slug = text(draft,'slug')
 if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.push('A valid URL slug is required')
 const cover = text(draft,'mediaUrl'), stayCover = text(draft,'stayCover')
 if (!cover || !isContentImageUrl(cover)) errors.push('A valid dive cover image is required')
 const diveGallery = images(draft,'gallery'), stayGallery = images(draft,'stayGallery')
 if ([...diveGallery,...stayGallery,...(stayCover ? [stayCover] : [])].some(url => !isContentImageUrl(url))) errors.push('Images must use valid HTTPS URLs or local paths')
 for (const key of ['nights','dives','capacity','rooms']) { const value = text(draft,key); if (value && (!/^\d+$/.test(value) || Number(value) < 1 || !Number.isSafeInteger(Number(value)))) errors.push(key+' must be a positive whole number') }
 for (const key of ['price','singlePrice','doublePrice']) { const value = text(draft,key); if (value && (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isFinite(Number(value)))) errors.push(key+' must be a valid non-negative price') }
 if (['price','singlePrice','doublePrice'].some(key => text(draft,key)) && !/^[A-Z]{3}$/.test(text(draft,'currency'))) errors.push('Use a three-letter currency code for prices')
 const videoGallery = images(draft,'videoGallery')
 if (videoGallery.some(url => !isTripVideoUrl(url))) errors.push('Videos must be direct MP4 or WebM files using HTTPS URLs or local paths')
 if (errors.length) return { snapshot: null, errors }
 const translated = (suffix: 'En'|'Ru') => ({title:text(draft,'title'+suffix),body:text(draft,'body'+suffix),seo:text(draft,'seo'+suffix),stay:text(draft,'stay'+suffix),meals:text(draft,'meals'+suffix),inclusions:text(draft,'inclusions'+suffix),extras:text(draft,'extras'+suffix),itinerary:text(draft,suffix==='En'?'itinerary':'itineraryRu'),faq:text(draft,'faq'+suffix)})
 return { errors: [], snapshot: { schemaVersion:1 as const, kind:'dive-trip' as const, slug, path:'/dive-trips/'+slug, country:text(draft,'country'), destination:text(draft,'destination'), cover, gallery:diveGallery, videoGallery, stayCover, stayGallery, stayType:text(draft,'stayType'), stayName:text(draft,'stayName'), stayLocation:text(draft,'stayLocation'), nights:text(draft,'nights'), dives:text(draft,'dives'), rooms:text(draft,'rooms'), capacity:text(draft,'capacity'), dates:text(draft,'dates'), currency:text(draft,'currency'), price:text(draft,'price'), doublePrice:text(draft,'doublePrice'), singlePrice:text(draft,'singlePrice'), en:translated('En'), ru:translated('Ru') } }
}

export type TripSnapshot = NonNullable<ReturnType<typeof tripSnapshot>['snapshot']>
