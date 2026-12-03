import { readGallery } from '@/lib/mediaGallery'
import type { Metadata } from 'next'
import MaldivesDiveGuide from '@/components/MaldivesDiveGuide'
import { maldivesGuideSites } from '@/lib/data/maldivesGuides'

const path = '/destinations/maldives/udhdhoo-reef'
export async function generateMetadata(): Promise<Metadata> {
 const cover=await readGallery(path).then(g=>g.cover).catch(()=>null)
 return {
  title: 'Дайвинг на Udhdhoo Reef | Мальдивы',
  description: 'Дайв-сайт Udhdhoo Reef на Мальдивах: кораллы, морские обитатели, условия погружения и подводные фотографии LokaWndr.',
  alternates: { canonical: `/ru${path}`, languages: { en: path, ru: `/ru${path}` } },
  openGraph: { type: 'article', title: 'Дайвинг на Udhdhoo Reef | LokaWndr', description: 'Узнайте об Udhdhoo Reef, условиях погружения и посмотрите подводные фотографии.', url: `/ru${path}`, images: [{ url: cover?.url || '/images/dive-sites/udhdhoo/reef-1.webp', alt: cover?.altRu || 'Коралловый риф и рыбы на Udhdhoo Reef на Мальдивах' }] },
}
}
export default function UdhdhooReefPageRU() { return <MaldivesDiveGuide site={maldivesGuideSites.find(s=>s.slug==='udhdhoo-reef')!} locale='ru'/> }
