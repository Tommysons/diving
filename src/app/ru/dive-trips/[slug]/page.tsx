import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PublishedTrip from '@/components/PublishedTrip'
import { publishedTrips } from '@/lib/publishedContent'
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }
async function getTrip(slug: string) { return (await publishedTrips()).find(trip => trip.slug === slug) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
 const trip = await getTrip((await params).slug)
 if (!trip) return {}
 const t = trip.ru
 return { title:t.title, description:t.seo, alternates:{canonical: '/ru' + trip.path, languages:{en:trip.path,ru:'/ru'+trip.path}}, openGraph:{title:t.title,description:t.seo,images:[{url:trip.cover,alt:t.title}]} }
}
export default async function Page({ params }: Props) {
 const trip = await getTrip((await params).slug)
 if (!trip) notFound()
 return <PublishedTrip trip={trip} locale='ru'/>
}
