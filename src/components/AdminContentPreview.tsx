'use client'

import Image from 'next/image'
import { blogDraftBlocks } from '@/lib/blogDraftBlocks'
import { viluMapEntry } from '@/lib/data/viluMap'
import { DIVE_FAQ_COUNT } from '@/lib/contentPublishing'

type Draft = Record<string, string>

export default function AdminContentPreview({ kind, draft, locale }: { kind: 'blog' | 'dive-site'; draft: Draft; locale: 'en' | 'ru' }) {
  const ru = locale === 'ru', suffix = ru ? 'Ru' : 'En'
  const title = draft['title' + suffix] || (ru ? 'Название' : 'Title')
  const body = draft['body' + suffix] || ''
  const depth = draft.reefDepthMin && draft.reefDepthMax ? `${draft.reefDepthMin}–${draft.reefDepthMax} ${ru ? 'м' : 'm'}` : draft['depth' + (ru ? 'Ru' : '')] || '—'
  const image = draft.mediaUrl || ''
  const mapEntry = kind === 'dive-site' ? viluMapEntry(draft.viluMapNumber || '') : undefined
  const gallery = (draft.gallery || '').split('\n').filter(url => /^https:\/\/[^\s]+$/.test(url) || /^\/(?!\/)[^\s]+$/.test(url))
  const safeImage = /^https:\/\/[^\s]+$/.test(image) || /^\/(?!\/)[^\s]+$/.test(image)
  return <div className='space-y-6 rounded-2xl border border-cyan-200/30 bg-[#06283a] p-4 sm:p-7'>
    <p className='text-xs uppercase tracking-wider text-cyan-200'>Template preview · {ru ? 'Russian' : 'English'} · Draft only</p>
    <div className='rounded-3xl border border-white/15 bg-[#0b354a] p-6 text-center'><h3 className='text-3xl font-bold'>{title}</h3>{kind === 'blog' && draft.articleDate && <p className='mt-3 text-slate-300'>{draft.articleDate}</p>}</div>
    {mapEntry && <p className='rounded-xl border border-cyan-200/30 p-3 text-sm'>{ru ? 'Место на карте Vilu Reef' : 'Vilu Reef map position'}: {draft.viluMapNumber}. {mapEntry.name}</p>}
    {safeImage && <Image src={image} alt={title} width={900} height={500} unoptimized className='max-h-96 w-full rounded-3xl object-cover' />}
    {kind === 'blog' ? <div className='space-y-4'>{blogDraftBlocks(body).map((block, index) => <div key={index} className='rounded-2xl border border-white/10 bg-[#0b354a] p-5'>
      {block.type === 'heading' ? <h4 className='text-2xl font-bold'>{block.value}</h4> : block.type === 'list' ? <ul className='list-disc pl-6'>{block.items?.map((item, i) => <li key={i}>{item}</li>)}</ul> : block.type === 'quote' ? <blockquote className='border-l-4 border-cyan-300 pl-4 italic'>{block.value}</blockquote> : <p className='leading-8'>{block.value}</p>}
    </div>)}</div> : <><p className='whitespace-pre-wrap leading-8'>{body}</p><div className='rounded-3xl border border-cyan-200/20 bg-[#0a3c50] p-6'><h4 className='text-xl font-bold'>{ru ? 'Условия погружения' : 'Dive conditions'}</h4><dl className='mt-4 grid grid-cols-2 gap-4'>{[['depth', ru ? 'Глубина рифа' : 'Reef depth'], ['current', ru ? 'Течение' : 'Current'], ['visibility', ru ? 'Видимость' : 'Visibility'], ['boat', ru ? 'Путь на лодке' : 'Boat journey']].map(([key, label]) => <div key={key}><dt className='text-sm text-cyan-100'>{label}</dt><dd>{key === 'depth' ? depth : draft[key + (ru ? 'Ru' : '')] || '—'}</dd></div>)}</dl></div></>}
    {kind === 'dive-site' && gallery.length > 0 && <div><h4 className='mb-3 text-lg font-bold'>{ru ? 'Фотогалерея' : 'Photo gallery'}</h4><div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>{gallery.map((url, index) => <Image key={url + index} src={url} alt={`${title} ${index + 1}`} width={320} height={200} unoptimized className='aspect-video w-full rounded-xl object-cover' />)}</div></div>}
    {kind === 'dive-site' && Array.from({length:DIVE_FAQ_COUNT},(_,index)=>({question:draft[`faq${index+1}Question${suffix}`],answer:draft[`faq${index+1}Answer${suffix}`]})).some(faq=>faq.question&&faq.answer) && <section><h4 className='mb-3 text-lg font-bold'>{ru?'Вопросы о погружении':'Dive planning questions'}</h4><div className='space-y-4'>{Array.from({length:DIVE_FAQ_COUNT},(_,index)=>({question:draft[`faq${index+1}Question${suffix}`],answer:draft[`faq${index+1}Answer${suffix}`]})).filter(faq=>faq.question&&faq.answer).map((faq,index)=><div key={index}><h5 className='font-semibold'>{faq.question}</h5><p className='whitespace-pre-wrap'>{faq.answer}</p></div>)}</div></section>}
  </div>
}
