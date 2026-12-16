import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import DiveEnquiryForm from '@/components/DiveEnquiryForm'

export const metadata: Metadata = { title: 'Спланируйте погружение', description: 'Узнайте о дайвинге на Мальдивах и в Таиланде с LokaWndr.', alternates: { canonical: '/ru/plan-diving', languages: { en: '/plan-diving', ru: '/ru/plan-diving' } } }
export default async function Page({ searchParams }: { searchParams: Promise<{ destination?: string; trip?: string }> }) {
  const { destination, trip } = await searchParams
  const initialDestination = destination === 'maldives' ? 'Maldives' : destination === 'thailand' ? 'Thailand' : ''
  return <><Header/><main lang='ru' className='flex min-h-screen justify-center bg-[#06283a] px-4 py-12'><DiveEnquiryForm locale='ru' initialDestination={initialDestination} initialTrip={typeof trip === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trip) ? trip : ''}/></main><Footer/></>
}
