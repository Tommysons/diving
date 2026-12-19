import DiveGuideLayout, { type DiveGuide } from '@/components/DiveGuideLayout'
import type { PublicationSnapshot } from '@/lib/contentPublishing'

export default function PublishedDiveGuide({ content, locale }: { content: PublicationSnapshot; locale: 'en' | 'ru' }) {
 const ru = locale === 'ru', data = content[locale], base = ru ? '/ru' : ''
 const destination = content.country.toLowerCase() === 'maldives' ? 'maldives' : 'thailand'
 const depth = content.reefDepth ? `${content.reefDepth.min}–${content.reefDepth.max} ${ru ? 'м' : 'm'}` : (ru ? 'Уточняйте' : 'Check locally')
 const guide: DiveGuide = {
  name: data.title, intro: data.excerpt || data.body, description: data.body, cover: content.cover,
  photos: content.gallery, faqs: data.faqs, conditions: [
   { label: ru ? 'Глубина рифа' : 'Reef depth', value: depth },
   { label: ru ? 'Течение' : 'Current', value: data.current },
   { label: ru ? 'Видимость' : 'Visibility', value: data.visibility },
   ...(data.boat ? [{ label: ru ? 'Путь на лодке' : 'Boat journey', value: data.boat }] : []),
  ], locale, destination, backHref: `${base}/destinations/${destination}`, mapHref: `${base}/destinations/${destination}`,
 }
 return <DiveGuideLayout guide={guide}/>
}
