import { publishedContent } from '@/lib/publishedContent'
import { publicMaldivesGalleries } from '@/lib/publicMaldivesGalleries'
import type { Metadata } from 'next'
import LokaWndrAtlas from '@/components/LokaWndrAtlas'
export const metadata: Metadata = { title: 'Исследовать Землю | LokaWndr Atlas', description: 'Исследуйте дайв-сайты Ко Тао в интерактивном атласе LokaWndr.' }
export const dynamic='force-dynamic'
export default async function AtlasPage(){const [maldivesGalleries,thailandGalleries]=await Promise.all([publicMaldivesGalleries(),publicMaldivesGalleries('Thailand')]);return <LokaWndrAtlas maldivesGalleries={maldivesGalleries} thailandGalleries={thailandGalleries} locale='ru' maldivesSites={(await publishedContent('dive-site').catch(()=>[])).filter(site=>site.country.toLowerCase()==='maldives')}/>}
