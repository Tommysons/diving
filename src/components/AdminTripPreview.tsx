'use client'

import Image from 'next/image'
import { isTripVideoUrl } from '@/lib/tripPublishing'
import { isContentImageUrl } from '@/lib/contentPublishing'

type Draft = Record<string, string>
export default function AdminTripPreview({ draft, locale }: { draft: Draft; locale: 'en' | 'ru' }) {
 const ru = locale === 'ru', suffix = ru ? 'Ru' : 'En'
 const title = draft['title' + suffix] || (ru ? 'Название поездки' : 'Trip title')
 const groups = [
  [ru ? 'О поездке' : 'About the trip', draft['body' + suffix]],
  [ru ? 'Проживание' : 'Accommodation', draft['stay' + suffix]],
  [ru ? 'Питание' : 'Meals', draft['meals' + suffix]],
  [ru ? 'Что включено' : 'What is included', draft['inclusions' + suffix]],
  [ru ? 'Дополнительные расходы' : 'Optional extras', draft['extras' + suffix]],
  [ru ? 'Программа' : 'Itinerary', draft[ru ? 'itineraryRu' : 'itinerary']],
  [ru ? 'Вопросы и ответы' : 'Questions and answers', draft['faq' + suffix]],
 ]
 const galleries = [[ru ? 'Фотографии погружений' : 'Dive photos', draft.gallery], [ru ? 'Фотографии проживания' : 'Accommodation photos', draft.stayGallery]]
 return <section className='space-y-5 rounded-2xl border border-cyan-200/30 bg-[#06283a] p-5 sm:p-7'>
  <p className='text-xs uppercase tracking-wider text-cyan-200'>Template preview · {ru ? 'Russian' : 'English'} · Draft only</p>
  <p className='text-sm text-cyan-100'>{[draft.country, draft.destination].filter(Boolean).join(' · ')}</p>
  <h3 className='text-3xl font-bold'>{title}</h3>
  {draft.mediaUrl && isContentImageUrl(draft.mediaUrl) && <Image src={draft.mediaUrl} alt={title} width={900} height={500} unoptimized className='max-h-96 w-full rounded-2xl object-cover' />}
  <dl className='grid grid-cols-2 gap-3 sm:grid-cols-3'>{[[ru ? 'Ночей' : 'Nights', draft.nights], [ru ? 'Погружений' : 'Dives', draft.dives], [ru ? 'Максимум гостей' : 'Maximum guests', draft.capacity], [ru ? 'Даты' : 'Dates', draft.dates], [ru ? 'Двухместное размещение' : 'Double sharing', draft.doublePrice], [ru ? 'Одноместное размещение' : 'Single occupancy', draft.singlePrice], [ru ? 'Другая цена' : 'Other price', draft.price]].filter(([, value]) => value).map(([label, value]) => <div key={label} className='rounded-xl border border-white/15 p-3'><dt className='text-sm text-cyan-100'>{label}</dt><dd>{value}{/price|double sharing|single occupancy|размещение|цена/i.test(label) && draft.currency ? ' ' + draft.currency : ''}</dd></div>)}</dl>
  {groups.filter(([, content]) => content).map(([label, content]) => <div key={label}><h4 className='text-xl font-bold'>{label}</h4><p className='mt-2 whitespace-pre-wrap leading-7'>{content}</p></div>)}
  {galleries.map(([label, list]) => { const images = (list || '').split('\n').map(url => url.trim()).filter(url => url && isContentImageUrl(url)); return images.length ? <div key={label}><h4 className='mb-3 text-xl font-bold'>{label}</h4><div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>{images.map((url, i) => <Image key={url + i} src={url} alt={label + ' ' + (i + 1)} width={320} height={200} unoptimized className='aspect-video w-full rounded-xl object-cover' />)}</div></div> : null })}
  {(draft.videoGallery || '').split('\n').map(url => url.trim()).filter(isTripVideoUrl).length > 0 && <div><h4 className='mb-3 text-xl font-bold'>{ru ? 'Видео погружений' : 'Dive videos'}</h4><div className='grid gap-3 sm:grid-cols-2'>{(draft.videoGallery || '').split('\n').map(url => url.trim()).filter(isTripVideoUrl).map((url, i) => <video key={url + i} controls playsInline preload='metadata' className='aspect-video w-full rounded-xl bg-black' aria-label={(ru ? 'Видео погружения ' : 'Dive video ') + (i + 1)}><source src={url}/></video>)}</div></div>}
 </section>
}
