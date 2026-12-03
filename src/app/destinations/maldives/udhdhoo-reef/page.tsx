import { readGallery } from '@/lib/mediaGallery'
import type { Metadata } from 'next'
import MaldivesDiveGuide from '@/components/MaldivesDiveGuide'
import { maldivesGuideSites } from '@/lib/data/maldivesGuides'

const path = '/destinations/maldives/udhdhoo-reef'
export async function generateMetadata(): Promise<Metadata> {
 const cover=await readGallery(path).then(g=>g.cover).catch(()=>null)
 return {
  title: 'Udhdhoo Reef Diving Guide | Maldives',
  description: 'Explore Udhdhoo Reef in the Maldives: coral, marine life, dive conditions and underwater photos from LokaWndr.',
  alternates: { canonical: path, languages: { en: path, ru: `/ru${path}` } },
  openGraph: { type: 'article', title: 'Udhdhoo Reef Diving Guide | LokaWndr', description: 'Discover Udhdhoo Reef, dive conditions and underwater photos from the Maldives.', url: path, images: [{ url: cover?.url || '/images/dive-sites/udhdhoo/reef-1.webp', alt: cover?.altEn || 'Coral reef and fish at Udhdhoo Reef in the Maldives' }] },
}
}
export default function UdhdhooReefPage() { return <MaldivesDiveGuide site={maldivesGuideSites.find(s=>s.slug==='udhdhoo-reef')!} locale='en'/> }
