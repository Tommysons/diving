import { publishedContent } from '@/lib/publishedContent'
import { publicMaldivesGalleries } from '@/lib/publicMaldivesGalleries'
import ThailandExperience from '@/components/ThailandExperience'
export const metadata = { title: 'Koh Tao Diving Guide & Thailand Dive Sites | LokaWndr', description: 'Plan scuba diving in Koh Tao: compare Twins, Chumphon Pinnacle, wrecks, dive conditions, photos and local dive-site guides.', openGraph: { type: 'website', title: 'Koh Tao Diving Guide & Thailand Dive Sites | LokaWndr', description: 'Explore Koh Tao dive sites, wrecks, pinnacles and real underwater videos from LokaWndr.', url: '/destinations/thailand' }, alternates: { canonical: '/destinations/thailand', languages: { en: '/destinations/thailand', ru: '/ru/destinations/thailand' } } }
export const dynamic='force-dynamic'
export default async function ThailandPage() { return <ThailandExperience galleries={await publicMaldivesGalleries('Thailand')} locale='en' sites={(await publishedContent('dive-site').catch(()=>[])).filter(site=>site.country.toLowerCase()==='thailand')} /> }
