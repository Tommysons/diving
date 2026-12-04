'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { Menu, X, ChevronDown } from 'lucide-react'

export default function Navbar() {
  const [open,setOpen] = useState(false)
  const pathname = usePathname() || '/'
  const ru = pathname.startsWith('/ru')
  const base = ru ? '/ru' : ''
  const path = ru ? pathname.replace(/^\/ru/, '') || '/' : pathname
  const items = [
    { label:ru?'Атлас Земли':'Explore Earth',href:base+'/atlas' },
    { label:ru?'Направления':'Destinations',href:base+'/destinations', children:[{label:ru?'Таиланд':'Thailand',href:base+'/destinations/thailand'},{label:ru?'Мальдивы':'Maldives',href:base+'/destinations/maldives'}] },
    { label:ru?'Активности':'Activities',href:base+'/activities',children:[{label:ru?'Дайвинг':'Diving',href:base+'/diving',nested:true},{label:ru?'Снорклинг':'Snorkeling',href:base+'/snorkeling',nested:false}] },
    { label:ru?'Блог':'Blog',href:base+'/blog' },
    { label:ru?'Видео':'Videos',href:base+'/videos' },
    { label:ru?'О нас':'About',href:base+'/aboutme' },
    { label:ru?'Контакты':'Contact',href:base+'/contact' },
  ]
  const localePath = (target:'en'|'ru') => target==='ru' ? '/ru'+(path==='/'?'':path) : path
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])
  return <nav className='sticky top-0 z-50 border-b border-cyan-200/10 bg-[#031c2e]/95 text-white shadow-[0_10px_30px_#00101b55] backdrop-blur-xl'>
    <div className='mx-auto flex min-h-[74px] max-w-[1480px] items-center justify-between gap-5 px-5 md:px-8'>
      <Link href={base||'/'} className='flex shrink-0 items-center gap-3' aria-label='LokaWndr home'>
        <Image src='/images/logo.png' alt='' width={56} height={48} className='h-12 w-14 object-contain' />
        <span><strong className='block text-2xl font-extrabold leading-none tracking-tight'>LokaWndr</strong><small className='mt-1 block text-[9px] font-bold tracking-[0.18em] text-cyan-100'>EXPLORE · DIVE · SNORKEL</small></span>
      </Link>
      <div className='hidden items-center gap-3 xl:flex'>
        <Link href={base||'/'} aria-current={pathname===(base||'/') ? 'page' : undefined} className={pathname===(base||'/')?'border-b-2 border-cyan-300 pb-1 text-sm font-semibold':'pb-1 text-sm font-semibold text-slate-100 hover:text-cyan-200'}>{ru?'Главная':'Home'}</Link>
        {items.map(item=><div key={item.label} className='group relative'>
          <Link href={item.href} aria-current={pathname===item.href ? 'page' : undefined} className={`flex items-center gap-1 rounded-lg px-1 py-3 text-sm font-semibold transition hover:text-cyan-200 ${pathname===item.href?'text-cyan-200':'text-slate-100'}`}>{item.label}{item.children&&<ChevronDown size={14}/>}</Link>
          {item.children&&<div className='invisible absolute left-0 top-full min-w-48 rounded-xl border border-cyan-200/15 bg-[#062b41] p-2 opacity-0 shadow-2xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'>{item.children.map(child=><div key={child.href} className='group/sub relative'><Link href={child.href} className='block rounded-md px-3 py-2 text-sm hover:bg-white/10'>{child.label}{'nested' in child && child.nested?' ›':''}</Link>{'nested' in child && child.nested&&<div className='invisible absolute left-full top-0 min-w-36 rounded-xl border border-cyan-200/15 bg-[#062b41] p-2 opacity-0 shadow-xl group-hover/sub:visible group-hover/sub:opacity-100 group-focus-within/sub:visible group-focus-within/sub:opacity-100'><Link href={base+'/scubadivingcourses'} className='block rounded-md px-3 py-2 text-sm hover:bg-white/10'>{ru?'Курсы дайвинга':'Diving Courses'}</Link><Link href={base+'/dive-trips'} className='block rounded-md px-3 py-2 text-sm hover:bg-white/10'>{ru?'Дайвинг-туры':'Dive Trips'}</Link></div>}</div>)}</div>}
        </div>)}
      </div>
      <div className='hidden shrink-0 items-center gap-3 md:flex'>
        <Link href={localePath('en')} className={!ru?'font-bold':'text-slate-300'}>EN</Link><span className='text-white/40'>|</span><Link href={localePath('ru')} className={ru?'font-bold':'text-slate-300'}>RU</Link>
        <Link href={base+'/plan-diving'} className='ml-2 rounded-xl bg-cyan-100 px-4 py-2.5 text-sm font-bold text-[#062536] transition hover:bg-white'>{ru?'Спланировать дайвинг':'Plan Your Diving'}</Link>
      </div>
      <button className='rounded-xl border border-white/20 p-2.5 xl:hidden' aria-label={open?(ru?'Закрыть меню':'Close menu'):(ru?'Открыть меню':'Open menu')} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div>
    {open&&<div className='absolute left-0 right-0 top-full max-h-[80vh] overflow-auto border-t border-white/15 bg-[#03283b] px-6 py-5 shadow-2xl xl:hidden'>
      <Link onClick={()=>setOpen(false)} href={base||'/'} aria-current={pathname===(base||'/') ? 'page' : undefined} className='block min-h-11 py-3 font-semibold'>{ru?'Главная':'Home'}</Link>
      {items.map(item=><div key={item.label}><Link onClick={()=>setOpen(false)} href={item.href} aria-current={pathname===item.href ? 'page' : undefined} className='block min-h-11 py-2 font-semibold'>{item.label}</Link>{item.children?.map(child=><div key={child.href}><Link onClick={()=>setOpen(false)} href={child.href} className='block min-h-11 py-2 pl-5 text-sm text-cyan-100'>{child.label}</Link>{'nested' in child && child.nested&&<div className='pl-5'><Link onClick={()=>setOpen(false)} href={base+'/scubadivingcourses'} className='block min-h-11 py-2 pl-5 text-sm text-white'>{ru?'Курсы дайвинга':'Diving Courses'}</Link><Link onClick={()=>setOpen(false)} href={base+'/dive-trips'} className='block min-h-11 py-2 pl-5 text-sm text-white'>{ru?'Дайвинг-туры':'Dive Trips'}</Link></div>}</div>)}</div>)}
      <div className='mt-4 flex gap-5 border-t border-white/15 pt-4'><Link href={localePath('en')} onClick={()=>setOpen(false)}>EN</Link><Link href={localePath('ru')} onClick={()=>setOpen(false)}>RU</Link><Link href={base+'/plan-diving'} onClick={()=>setOpen(false)}>{ru?'Спланировать дайвинг':'Plan diving'}</Link></div>
    </div>}
  </nav>
}
