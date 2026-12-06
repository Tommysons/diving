import { publishedContent } from '@/lib/publishedContent'
import { publicMaldivesGalleries } from '@/lib/publicMaldivesGalleries'
import type { Metadata } from 'next'
import LokaWndrAtlas from '@/components/LokaWndrAtlas'
export const metadata: Metadata = { title: 'Explore Earth | LokaWndr Atlas', description: 'Explore Koh Tao dive sites on the interactive LokaWndr Atlas.' }
export const dynamic='force-dynamic'
export default async function AtlasPage(){const [maldivesGalleries,thailandGalleries]=await Promise.all([publicMaldivesGalleries(),publicMaldivesGalleries('Thailand')]);return <LokaWndrAtlas maldivesGalleries={maldivesGalleries} thailandGalleries={thailandGalleries} locale='en' maldivesSites={(await publishedContent('dive-site').catch(()=>[])).filter(site=>site.country.toLowerCase()==='maldives')}/>}
