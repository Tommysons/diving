import Link from 'next/link'
import type { PublicationSnapshot } from '@/lib/contentPublishing'

export default function PublishedDiveSitesList({ sites, locale, title }: { sites: PublicationSnapshot[]; locale: 'en' | 'ru'; title?: string }) {
 if (!sites.length) return null
 return <section className='mx-auto max-w-6xl px-6 py-12 text-white'><h2 className='text-3xl font-bold'>{title || (locale === 'ru' ? 'Другие дайв-сайты' : 'More dive sites')}</h2><div className='mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>{sites.map(site => <Link key={site.path} href={(locale === 'ru' ? '/ru' : '') + site.path} className='rounded-2xl border border-white/20 bg-white/5 p-5 hover:border-cyan-200'><h3 className='text-xl font-bold'>{site[locale].title}</h3><p className='mt-2 text-sm text-slate-200'>{site.destination}</p><p className='mt-3 text-cyan-100'>{locale === 'ru' ? 'Подробнее' : 'Explore dive site'} →</p></Link>)}</div></section>
}
