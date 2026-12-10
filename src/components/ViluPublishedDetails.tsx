import Image from 'next/image'
import Link from 'next/link'
import type { PublicationSnapshot } from '@/lib/contentPublishing'

export default function ViluPublishedDetails({ content, locale }: { content: PublicationSnapshot; locale: 'en' | 'ru' }) {
 const ru = locale === 'ru', data = content[locale]
 const depth = content.reefDepth ? `${content.reefDepth.min}–${content.reefDepth.max} ${ru ? 'м' : 'm'}` : '—'
 return <>
  <div className='relative aspect-video overflow-hidden rounded-xl'><Image src={content.cover} alt={data.title} unoptimized={content.cover.startsWith('https://')} fill sizes='(max-width: 768px) 100vw, 40vw' className='object-cover'/></div>
  <h3 className='mt-5 text-2xl font-bold'>{data.title}</h3><p className='mt-3 whitespace-pre-line text-sm leading-7 text-slate-200'>{data.body}</p>
  <dl className='mt-5 grid grid-cols-3 gap-2 border-y border-white/15 py-4 text-xs'>{[[ru?'Глубина рифа':'Reef depth',depth],[ru?'Течение':'Current',data.current],[ru?'Видимость':'Visibility',data.visibility],...(data.boat?[[ru?'Поездка на лодке':'Boat trip',data.boat]]:[])].map(([label,value])=><div key={label}><dt className='text-slate-400'>{label}</dt><dd className='mt-1 font-bold'>{value}</dd></div>)}</dl>
  {content.gallery.length>0&&<><h4 className='mt-5 font-bold'>{ru?'Фотогалерея':'Photo gallery'}</h4><div className='mt-3 grid grid-cols-3 gap-2'>{content.gallery.map((url,i)=><a key={url} href={url} target='_blank' rel='noopener noreferrer' className='relative aspect-square overflow-hidden rounded-lg'><Image src={url} alt={`${data.title} — ${ru?'фотография':'photo'} ${i+1}`} unoptimized={url.startsWith('https://')} fill sizes='(max-width: 768px) 30vw, 16vw' className='object-cover'/></a>)}</div></>}
  <p className='mt-4 text-xs text-slate-400'>{ru?'Уточняйте условия у местного дайв-центра.':'Confirm conditions with the local dive centre.'}</p>
  <Link href={(ru?'/ru':'')+content.path} className='mt-5 inline-flex min-h-11 items-center rounded-xl border border-white/50 px-5 py-3 font-semibold hover:bg-white/10'>{ru?'Подробнее о дайв-сайте':'View Full Dive-Site Guide'}</Link>
 </>
}
