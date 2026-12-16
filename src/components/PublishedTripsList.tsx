import Link from 'next/link'
import Image from 'next/image'
import type { TripSnapshot } from '@/lib/tripPublishing'
export default function PublishedTripsList({ trips, locale }: { trips: TripSnapshot[]; locale: 'en'|'ru' }) {
 if (!trips.length) return null
 const ru = locale === 'ru'
 return <section className='mx-auto max-w-6xl px-6 pb-16'><h2 className='mb-6 text-3xl font-bold'>{ru?'Другие дайвинг-путешествия':'More dive trips'}</h2><div className='grid gap-5 md:grid-cols-2'>{trips.map(trip=><article key={trip.slug} className='overflow-hidden rounded-2xl border border-cyan-200/25 bg-[#103246]'><Image src={trip.cover} alt={trip[locale].title} width={800} height={450} unoptimized className='aspect-video w-full object-cover'/><div className='space-y-3 p-6'><p className='text-sm text-cyan-100'>{trip.country} · {trip.destination}</p><h3 className='text-2xl font-bold'>{trip[locale].title}</h3><Link className='inline-block underline' href={(ru?'/ru':'')+trip.path}>{ru?'Посмотреть поездку':'View trip details'} →</Link></div></article>)}</div></section>
}
