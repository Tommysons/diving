import Image from 'next/image'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import type { TripSnapshot } from '@/lib/tripPublishing'

export default function PublishedTrip({ trip, locale }: { trip: TripSnapshot; locale: 'en'|'ru' }) {
 const ru = locale === 'ru', t = trip[locale]
 const sections = [[ru?'Проживание':'Accommodation',t.stay],[ru?'Питание':'Meals',t.meals],[ru?'Что включено':'What is included',t.inclusions],[ru?'Дополнительные расходы':'Optional extras',t.extras],[ru?'Программа':'Itinerary',t.itinerary],[ru?'Вопросы и ответы':'Questions and answers',t.faq]]
 const photos = [[ru?'Подводные фотографии':'Dive photos',trip.gallery],[ru?'Проживание':'Accommodation photos',trip.stayGallery]] as const
 const prices = [[ru?'Двухместное размещение':'Double sharing',trip.doublePrice],[ru?'Одноместное размещение':'Single occupancy',trip.singlePrice],[ru?'Другая цена':'Other price',trip.price]]
 return <><Header/><main className='min-h-screen bg-[#061725] text-white'><section className='relative isolate min-h-[55vh] overflow-hidden px-6 py-24'><Image src={trip.cover} alt={t.title} fill priority unoptimized className='object-cover' sizes='100vw'/><div className='absolute inset-0 bg-gradient-to-r from-[#031522] via-[#031522]/90 to-[#031522]/45'/><div className='relative mx-auto max-w-6xl'><p className='text-sm uppercase tracking-wider text-cyan-200'>{trip.country} · {trip.destination}</p><h1 className='my-5 max-w-4xl text-4xl font-extrabold md:text-6xl'>{t.title}</h1><p className='max-w-3xl whitespace-pre-wrap text-lg'>{t.body}</p><Link className='mt-8 inline-block rounded-lg bg-cyan-200 px-6 py-3 font-bold text-[#052331]' href={(ru?'/ru':'')+'/plan-diving?trip='+encodeURIComponent(trip.slug)}>{ru?'Узнать о поездке':'Enquire about this trip'}</Link></div></section><div className='mx-auto max-w-6xl space-y-12 px-6 py-12'>
 <dl className='grid grid-cols-2 gap-4 md:grid-cols-4'>{[[ru?'Ночей':'Nights',trip.nights],[ru?'Погружений':'Dives',trip.dives],[ru?'Максимум гостей':'Maximum guests',trip.capacity],[ru?'Даты':'Dates',trip.dates]].filter(([,v])=>v).map(([label,v])=><div key={label} className='rounded-xl border border-cyan-200/25 bg-[#103246] p-5'><dt className='text-sm text-cyan-100'>{label}</dt><dd className='mt-2 text-xl font-bold'>{v}</dd></div>)}</dl>
 {sections.filter(([,v])=>v).map(([label,v])=><section key={label}><h2 className='text-2xl font-bold'>{label}</h2><p className='mt-4 whitespace-pre-wrap leading-8 text-slate-100'>{v}</p></section>)}
 {prices.some(([,value])=>value)&&<section><h2 className='text-2xl font-bold'>{ru?'Стоимость':'Pricing'}</h2><div className='mt-4 grid gap-4 md:grid-cols-3'>{prices.filter(([,v])=>v).map(([label,v])=><div key={label} className='rounded-xl border border-cyan-200/25 bg-[#103246] p-5'><p>{label}</p><p className='mt-2 text-2xl font-bold'>{v} {trip.currency}</p></div>)}</div></section>}
 {photos.map(([label,items])=>items.length>0&&<section key={label}><h2 className='text-2xl font-bold'>{label}</h2><div className='mt-4 grid grid-cols-2 gap-3 md:grid-cols-3'>{items.map((url,i)=><a href={url} key={url+i}><Image src={url} alt={label+' '+(i+1)} width={600} height={400} unoptimized className='aspect-video w-full rounded-xl object-cover'/></a>)}</div></section>)}
 <p className='text-sm text-slate-300'>{ru?'Наличие мест и условия требуют подтверждения. Отправка запроса не является бронированием.':'Availability and arrangements require confirmation. Sending an enquiry does not make a booking.'}</p><Link className='underline' href={(ru?'/ru':'')+'/dive-trips'}>{ru?'Все дайвинг-туры':'All dive trips'}</Link>
 </div></main><Footer/></>
}
