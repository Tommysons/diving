import { publishedContent } from '@/lib/publishedContent'
import { publicMaldivesGalleries } from '@/lib/publicMaldivesGalleries'
import ThailandExperience from '@/components/ThailandExperience'
export const metadata = { title: 'Дайвинг на Ко Тао — гид по дайв-сайтам | LokaWndr', description: 'Гид по дайвингу на Ко Тао: Twins, Chumphon Pinnacle, затонувшие корабли, глубины, условия и фотографии дайв-сайтов.', openGraph: { type: 'website', title: 'Дайвинг на Ко Тао и в Таиланде | LokaWndr', description: 'Исследуйте рифы Ко Тао, затонувшие корабли и подводные видео с LokaWndr.', url: '/ru/destinations/thailand' }, alternates: { canonical: '/ru/destinations/thailand', languages: { en: '/destinations/thailand', ru: '/ru/destinations/thailand' } } }
export const dynamic='force-dynamic'
export default async function ThailandPageRU() { return <ThailandExperience galleries={await publicMaldivesGalleries('Thailand')} locale='ru' sites={(await publishedContent('dive-site').catch(()=>[])).filter(site=>site.country.toLowerCase()==='thailand')} /> }
