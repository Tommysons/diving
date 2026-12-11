'use client'

import { useState, useSyncExternalStore } from 'react'
import { formButton, formCard, formHeading, formInput, formIntro, formLabel } from '@/lib/styles/form'

type Locale = 'en' | 'ru'
const subscribeReady = () => () => {}
const clientReady = () => true
const serverReady = () => false
export default function DiveEnquiryForm({ locale, initialDestination, initialTrip }: { locale: Locale; initialDestination?: string; initialTrip?: string }) {
  const ru = locale === 'ru'
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const [sent, setSent] = useState(false)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending || sent) return
    const form = event.currentTarget
    const data = new FormData(form)
    const get = (key: string) => String(data.get(key) || '').trim()
    const destination = get('destination')
    const message = [
      `Destination: ${destination}`,
      ...(initialTrip ? [`Trip: ${initialTrip}`] : []),
      `Travel dates: ${get('dates') || 'Not specified'}`,
      `Divers: ${get('divers')}`,
      `Non-divers: ${get('nonDivers') || '0'}`,
      `Experience: ${get('experience')}`,
      `Interest: ${get('interest')}`,
      `Additional details: ${get('message') || 'None'}`,
    ].join('\n')
    setSending(true)
    setStatus('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: get('name'), email: get('email'), subject: 'Diving enquiry: ' + destination, message, language: locale, kind: 'diving-enquiry' }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error()
      setSent(true)
      setStatus(result.confirmationSent ? (ru ? 'Спасибо! Ваш запрос отправлен, письмо с подтверждением отправлено на вашу почту.' : 'Thank you! Your enquiry has been sent, and a confirmation email is on its way.') : (ru ? 'Спасибо! Ваш запрос отправлен, но письмо с подтверждением сейчас недоступно.' : 'Thank you! Your enquiry has been sent, but a confirmation email is currently unavailable.'))
    } catch {
      setStatus(ru ? 'Не удалось отправить запрос. Попробуйте ещё раз или напишите на contact@lokawndr.com.' : 'We could not send your enquiry. Please try again or email contact@lokawndr.com.')
    } finally { setSending(false) }
  }
  return <div className={'w-full max-w-2xl '+formCard}>
    <h1 className={formHeading}>{ru ? 'Спланируйте своё погружение' : 'Plan your diving'}</h1>
    <p className={formIntro}>{ru ? 'Расскажите мне о своих планах, и я помогу разобраться в возможных вариантах. Наличие мест и условия зависят от подтверждения партнёра; отправка запроса не является бронированием.' : 'Tell me about your plans and I’ll help you explore possible options. Availability and arrangements depend on partner confirmation; sending an enquiry does not make a booking.'}</p>
    {initialTrip && <p className='mb-4 text-sm text-slate-700'>{ru ? 'Запрос о поездке' : 'Enquiry about trip'}: {initialTrip}</p>}
    {sent ? <p role='status' className='rounded-xl bg-cyan-50 p-4 text-[#073044]'>{status}</p> : <form method='post' action='/api/contact' onSubmit={submit} className='space-y-5'>
      <label className={formLabel}>{ru?'Имя':'Name'}<input required minLength={2} maxLength={200} autoComplete='name' name='name' className={formInput}/></label>
      <label className={formLabel}>{ru?'Электронная почта':'Email'}<input required maxLength={254} type='email' autoComplete='email' name='email' className={formInput}/></label>
      <label className={formLabel}>{ru?'Направление':'Destination'}<select required name='destination' className={formInput} defaultValue={initialDestination || ''}><option value='' disabled>{ru?'Выберите направление':'Choose a destination'}</option><option value='Maldives'>{ru?'Мальдивы':'Maldives'}</option><option value='Thailand'>{ru?'Таиланд':'Thailand'}</option><option value='Not sure'>{ru?'Пока не знаю':'Not sure yet'}</option></select></label>
      <label className={formLabel}>{ru?'Примерные даты поездки (необязательно)':'Approximate travel dates (optional)'}<input maxLength={160} name='dates' className={formInput} placeholder={ru?'Например: 2–9 февраля 2027 г. или февраль 2027 г.':'For example: 2–9 February 2027 or February 2027'}/><span className='mt-1 block text-sm font-normal text-slate-600'>{ru?'Можно указать примерный месяц, если точные даты ещё неизвестны.':'An approximate month is fine if you don’t know your exact dates yet.'}</span></label>
      <div className='grid gap-4 sm:grid-cols-2'><label className={formLabel}>{ru?'Количество дайверов':'Number of divers'}<input required type='number' min='1' max='100' name='divers' defaultValue='1' className={formInput}/></label><label className={formLabel}>{ru?'Не ныряют':'Non-divers'}<input type='number' min='0' max='100' name='nonDivers' defaultValue='0' className={formInput}/></label></div>
      <label className={formLabel}>{ru?'Ваш опыт':'Experience'}<select required name='experience' defaultValue='' className={formInput}><option value='' disabled>{ru?'Выберите вариант':'Choose an option'}</option><option value='First time'>{ru?'Первое погружение':'First time diving'}</option><option value='Certified diver'>{ru?'Сертифицированный дайвер':'Certified diver'}</option><option value='Mixed levels'>{ru?'Разный уровень в группе':'Mixed experience levels'}</option><option value='Other'>{ru?'Другое':'Other'}</option></select></label>
      <label className={formLabel}>{ru?'Что вас интересует?':'What are you looking for?'}<select required name='interest' defaultValue='' className={formInput}><option value='' disabled>{ru?'Выберите вариант':'Choose an option'}</option><option value='Fun dives'>{ru?'Фан-дайвинг':'Fun dives'}</option><option value='Course'>{ru?'Курс дайвинга':'A diving course'}</option><option value='Dive trip'>{ru?'Дайвинг-путешествие':'A dive trip'}</option><option value='Advice'>{ru?'Совет по планированию':'Planning advice'}</option></select></label>
      <label className={formLabel}>{ru?'Дополнительная информация (необязательно)':'Anything else? (optional)'}<textarea maxLength={4000} rows={4} name='message' className={formInput}/></label>
      <button disabled={!ready || sending} className={formButton} type='submit'>{sending?(ru?'Отправка…':'Sending…'):(ru?'Отправить запрос':'Send enquiry')}</button>
      {status && <p role='alert' className='text-red-700'>{status}</p>}
    </form>}
  </div>
}
