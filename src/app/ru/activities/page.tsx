import type { Metadata } from 'next'
import ExploreOverview from '@/components/ExploreOverview'
export const metadata: Metadata = { title: 'Океанские активности', description: 'Курсы дайвинга, погружения с гидом и снорклинг в Таиланде и на Мальдивах: выберите своё приключение с LokaWndr.', alternates: { canonical: '/ru/activities', languages: { en: '/activities', ru: '/ru/activities' } } }
export default function Page() { return <ExploreOverview locale='ru' kind='activities'/> }
