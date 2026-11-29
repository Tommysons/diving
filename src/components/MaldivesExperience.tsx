'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Fish, Waves, Play, Mail } from 'lucide-react'
import LokaVideoSection, { maldivesVideos } from '@/components/LokaVideoSection'
import ViluAtlas, { maldivesDetails } from '@/components/ViluAtlas'
import { UdhdhooCover, UdhdhooGallery } from '@/components/UdhdhooGallery'
import { maldivesGuideSites } from '@/lib/data/maldivesGuides'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { DivingTankIcon, SnorkelMaskIcon } from '@/components/ActivityIcons'

export default function MaldivesExperience({ locale }: { locale: 'en' | 'ru' }) {
  const ru = locale === 'ru'
  const base = ru ? '/ru' : ''
  const t = ru ? {
    label: 'ГЛАВА 02 · МАЛЬДИВЫ', title: 'Мальдивы под водой', intro: 'Рифы, морские обитатели и встречи, которые остаются в памяти надолго.',
    discover: 'Исследовать дайв-сайты', videos: 'Смотреть видео', why: 'Откройте Мальдивы с LokaWndr',
    whyText: 'Это новая глава истории LokaWndr: впечатления от дайвинга и снорклинга, подводные съёмки и знакомство с удивительной морской жизнью.',
    diving: 'Дайвинг', divingText: 'Исследуйте рифы и наблюдайте за морскими обитателями. Условия погружений зависят от атолла, сезона и конкретного дайв-сайта.',
    snorkeling: 'Снорклинг', snorkelingText: 'Даже с поверхности можно увидеть рифовых рыб, черепах и других обитателей океана. Всегда выбирайте подходящие условия и местного гида.',
    life: 'Встречи в океане', lifeText: 'Манты, китовые акулы, черепахи и скаты — часть удивительного подводного мира Мальдив. Наблюдения зависят от места и сезона и не гарантированы.',
    story: 'Истории из океана', storyText: 'Смотрите реальные подводные видео и следите за новыми путешествиями LokaWndr.',
    watch: 'YouTube LokaWndr', plan: 'Есть вопросы?', planText: 'Хотите узнать больше о дайвинге и снорклинге на Мальдивах? Напишите нам. Бронирование конкретных поездок пока не доступно.',
    contact: 'Связаться', other: 'Места для дайвинга на Мальдивах', note: 'Некоторые фотографии на странице взяты из существующей галереи LokaWndr.'
  } : {
    label: 'CHAPTER 02 · MALDIVES', title: 'The Maldives, Beneath the Surface', intro: 'Coral reefs, incredible marine life and ocean encounters worth remembering.',
    discover: 'Explore Dive Sites', videos: 'Watch Our Videos', why: 'Discover the Maldives with LokaWndr',
    whyText: 'This is a new chapter in the LokaWndr journey: scuba diving and snorkeling experiences, underwater footage and stories about extraordinary marine life.',
    diving: 'Scuba Diving', divingText: 'Explore reefs and discover marine life. Dive conditions vary by atoll, season and individual dive site.',
    snorkeling: 'Snorkeling', snorkelingText: 'From the surface, you can encounter reef fish, turtles and other ocean life. Choose suitable conditions and local guidance.',
    life: 'Ocean Encounters', lifeText: 'Manta rays, whale sharks, turtles and rays are among the Maldives’ remarkable marine animals. Sightings depend on location and season and are never guaranteed.',
    story: 'Stories from the Ocean', storyText: 'Watch real underwater videos and follow the next LokaWndr adventures.',
    watch: 'LokaWndr on YouTube', plan: 'Questions about the Maldives?', planText: 'Get in touch to learn more about diving and snorkeling. Specific trip bookings are not available here yet.',
    contact: 'Get in Touch', other: 'Explore Maldives Dive Sites', note: 'Some images on this page are from the existing LokaWndr gallery.'
  }
  return <><Header/><main className='bg-[#06283a] text-white'>
    <section className='relative isolate flex min-h-[530px] items-end overflow-hidden'>
      <Image src='/images/generated/maldives-diving.webp' alt={ru?'Дайвер над коралловым рифом':'Diver above a coral reef'} fill priority sizes='100vw' className='object-cover'/>
      <div className='absolute inset-0 bg-gradient-to-r from-[#032538]/90 via-[#032538]/55 to-[#032538]/20'/>
      <div className='absolute inset-0 bg-gradient-to-t from-[#032538] via-transparent to-transparent'/>
      <div className='ocean-motion-layer' aria-hidden='true'><div className='ocean-motion-light'/><div className='ocean-motion-bubbles'><i/><i/><i/><i/><i/><i/></div></div>
      <div className='relative mx-auto w-full max-w-[1480px] px-6 pb-20 pt-32 md:px-10'>
        <p className='text-xs font-bold tracking-[0.24em] text-cyan-100'>{t.label}</p>
        <h1 className='mt-4 max-w-3xl text-5xl font-extrabold leading-tight md:text-7xl'>{t.title}</h1>
        <p className='mt-5 max-w-2xl text-xl leading-relaxed text-slate-100'>{t.intro}</p>
        <div className='mt-8 flex flex-wrap gap-3'>
          <a href='#vilu-sites' className='rounded-xl bg-white px-6 py-3 font-bold text-[#062536]'>{t.discover}</a>
          <a href='https://www.youtube.com/@lokawndr' target='_blank' rel='noopener noreferrer' className='inline-flex items-center gap-2 rounded-xl border border-white px-6 py-3 font-bold'><Play size={18}/>{t.videos}</a>
        </div>
      </div>
    </section>
    <section id='explore' className='mx-auto max-w-[1480px] px-6 py-16 md:px-10'>
      <h2 className='text-3xl font-extrabold md:text-4xl'>{t.why}</h2>
      <p className='mt-4 max-w-3xl text-lg leading-8 text-slate-200'>{t.whyText}</p>
      <div className='mt-6 flex flex-wrap gap-3'><a href='#vilu-sites' className='inline-flex min-h-11 items-center rounded-xl bg-white px-5 py-3 font-bold text-[#062536]'>{ru?'Исследовать дайв-сайты':'Explore Dive Sites'}</a><Link href={base+'/scubadivingcourses'} className='inline-flex min-h-11 items-center rounded-xl border border-white/50 px-5 py-3 font-bold'>{ru?'Курсы дайвинга':'Scuba Diving Courses'}</Link></div>
      <div className='mt-10 grid gap-5 md:grid-cols-3'>
        {[
          {icon:<DivingTankIcon/>,title:t.diving,body:t.divingText},
          {icon:<SnorkelMaskIcon/>,title:t.snorkeling,body:t.snorkelingText},
          {icon:<Fish size={30}/>,title:t.life,body:t.lifeText}
        ].map(card=><article key={card.title} className='rounded-2xl border border-white/15 bg-white/[.06] p-7'>
          <span className='text-cyan-200'>{card.icon}</span><h3 className='mt-4 text-2xl font-bold'>{card.title}</h3>
          <p className='mt-3 leading-7 text-slate-200'>{card.body}</p>
        </article>)}
      </div>
    </section>
    <section id='vilu-sites' className='scroll-mt-24 mx-auto max-w-[1480px] px-6 py-16 md:px-10'>
      <p className='text-xs font-bold tracking-widest text-cyan-200'>LOKAWNDR · VILU REEF</p>
      <h2 className='mt-3 text-3xl font-extrabold'>{ru?'Дайв-сайты Vilu Reef':'Vilu Reef Dive Sites'}</h2>
      <p className='mt-4 max-w-3xl leading-8 text-slate-200'>{ru?'Sun Siyam Vilu Reef расположен в атолле Дхаалу. Исследуйте местные рифы и подводные скалы вместе с местным дайв-центром.':'Sun Siyam Vilu Reef is located in Dhaalu Atoll. Explore nearby reefs and underwater pinnacles with the local dive centre.'}</p>
      <p className='mt-5 rounded-xl border border-cyan-200/25 bg-cyan-950/50 px-5 py-4 font-semibold text-cyan-100'>{ru?'Другие дайв-сайты скоро будут исследованы с LokaWndr.':'Other dive sites will be LokaWndred soon.'}</p>
      <div className='mt-8'><ViluAtlas locale={locale}/></div>
      <div className='mt-8 grid gap-7 lg:grid-cols-2'>
        {[
          {name:'Yuki Reef',depth:'30–35 m',boat:'~15 min',en:maldivesGuideSites.find(s=>s.slug==='yuki-reef')!.en,ru:maldivesGuideSites.find(s=>s.slug==='yuki-reef')!.ru},
          {name:'Udhdhoo Reef',boat:'10 min',...maldivesDetails['Udhdhoo Reef']},
          {name:'Wella Giri',depth:'10–35 m',boat:'~25 min',en:maldivesGuideSites.find(s=>s.slug==='wella-giri')!.en,ru:maldivesGuideSites.find(s=>s.slug==='wella-giri')!.ru},
          {name:'Bandidhoo Giri',depth:'2–35 m',boat:'~30 min',en:maldivesGuideSites.find(s=>s.slug==='bandidhoo-giri')!.en,ru:maldivesGuideSites.find(s=>s.slug==='bandidhoo-giri')!.ru},
          {name:'Lhohi Caves',depth:'5–30 m',boat:'~15 min',en:maldivesGuideSites.find(s=>s.slug==='lhohi-caves')!.en,ru:maldivesGuideSites.find(s=>s.slug==='lhohi-caves')!.ru},
        ].map(site=><article key={site.name} className='group relative overflow-hidden rounded-2xl border border-white/15 bg-white/[.06] transition-colors hover:border-cyan-200/50 hover:bg-white/[.09]'>
          <Link href={base+'/destinations/maldives/'+maldivesGuideSites.find(item=>item.name===site.name)!.slug} aria-label={(ru?'Открыть гид: ':'Open dive-site guide: ')+site.name} className='absolute inset-0 z-[1] rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200'><span className='sr-only'>{ru?'Открыть гид по дайв-сайту':'Open dive-site guide'}</span></Link>
          {site.name==='Udhdhoo Reef'?<UdhdhooCover locale={locale}/>:site.name==='Bandidhoo Giri'?<div className='relative aspect-video'><Image src='/images/dive-sites/bandidhoo-giri/cover.webp' alt={ru?'Бандидху Гири — коралловый риф':'Bandidhoo Giri coral reef'} fill sizes='(max-width: 1024px) 100vw, 50vw' className='object-cover'/></div>:site.name==='Yuki Reef'?<div className='relative aspect-video'><Image src='/images/dive-sites/yuki-reef/4.webp' alt={ru?'Юки Риф — рифовая стена и анемоны':'Yuki Reef wall and anemones'} fill sizes='(max-width: 1024px) 100vw, 50vw' className='object-cover'/></div>:site.name==='Lhohi Caves'?<div className='relative aspect-video'><Image src='/images/dive-sites/lhohi-caves/2.png' alt={ru?'Лохи Кейвс — подводный навес':'Lhohi Caves underwater overhang'} fill sizes='(max-width: 1024px) 100vw, 50vw' className='object-cover'/></div>:site.name==='Wella Giri'?<div className='relative aspect-video'><Image src='/images/dive-sites/wella-giri/2.png' alt={ru?'Велла Гири — коралловый риф':'Wella Giri coral reef'} fill sizes='(max-width: 1024px) 100vw, 50vw' className='object-cover'/></div>:<div role='img' aria-label='To Be LokaWndred' className='grid aspect-video place-items-center bg-gradient-to-br from-cyan-800 via-[#064158] to-[#031a2c] p-6 text-center text-xl font-extrabold tracking-[.16em] text-cyan-50'>TO BE LOKAWNDRED</div>}
          <div className='p-6'><h3 className='text-2xl font-bold transition-colors group-hover:text-cyan-100'>{site.name}</h3><p className='mt-3 leading-7 text-slate-200'>{ru?site.ru:site.en}</p>
            <dl className='mt-5 grid grid-cols-3 gap-3 border-y border-white/15 py-4 text-sm'><div><dt className='text-slate-400'>{site.name==='Bandidhoo Giri'?(ru?'Диапазон глубин':'Depth range'):site.name==='Yuki Reef'?(ru?'Максимальная глубина':'Maximum depth'):(ru?'Глубина на схеме':'Chart depth')}</dt><dd className='mt-1 font-semibold'>{site.depth}</dd></div><div><dt className='text-slate-400'>{ru?'Поездка на лодке':'Boat trip'}</dt><dd className='mt-1 font-semibold'>{site.boat}</dd></div><div><dt className='text-slate-400'>{ru?'Течение':'Current'}</dt><dd className='mt-1 font-semibold'>{(site.name==='Wella Giri'||site.name==='Bandidhoo Giri')?(ru?'Слабое–сильное':'Slow–strong'):(site.name==='Udhdhoo Reef'||site.name==='Lhohi Caves'||site.name==='Yuki Reef')?(ru?'Слабое–умеренное':'Slow–moderate'):(ru?'Уточняйте':'Check locally')}</dd></div>{['Udhdhoo Reef','Wella Giri','Lhohi Caves','Bandidhoo Giri'].includes(site.name)&&<div><dt className='text-slate-400'>{ru?'Видимость':'Visibility'}</dt><dd className='mt-1 font-semibold'>{site.name==='Bandidhoo Giri'?(ru?'10+ м':'10+ m'):site.name==='Udhdhoo Reef'?(ru?'10–15+ м':'10–15+ m'):(ru?'10–15 м':'10–15 m')}</dd></div>}</dl>
            <h4 className='mt-6 text-sm font-bold uppercase tracking-wider text-cyan-200'>{ru?'Фотогалерея':'Photo gallery'}</h4>{site.name==='Udhdhoo Reef'?<div className='relative z-[2]'><UdhdhooGallery locale={locale}/></div>:site.name==='Bandidhoo Giri'?<div className='mt-3 grid grid-cols-3 gap-2'>{['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=><a key={n} href={`/images/dive-sites/bandidhoo-giri/${n}.webp`} target='_blank' rel='noopener noreferrer' className='relative z-[2] aspect-square overflow-hidden rounded-lg'><Image src={`/images/dive-sites/bandidhoo-giri/${n}.webp`} alt={`Bandidhoo Giri — ${n}`} fill sizes='(max-width: 768px) 30vw, 16vw' className='object-cover transition hover:scale-105'/></a>)}</div>:site.name==='Yuki Reef'?<div className='mt-3 grid grid-cols-3 gap-2'>{[4,1,2,3,5].map(n=><a key={n} href={`/images/dive-sites/yuki-reef/${n}.webp`} target='_blank' rel='noopener noreferrer' className='relative z-[2] aspect-square overflow-hidden rounded-lg'><Image src={`/images/dive-sites/yuki-reef/${n}.webp`} alt={`Yuki Reef — ${n}`} fill sizes='(max-width: 768px) 30vw, 16vw' className='object-cover transition hover:scale-105'/></a>)}</div>:site.name==='Lhohi Caves'?<div className='mt-3 grid grid-cols-3 gap-2'>{[2,7,4,5,3].map(n=><a key={n} href={`/images/dive-sites/lhohi-caves/${n}.png`} target='_blank' rel='noopener noreferrer' className='relative z-[2] aspect-square overflow-hidden rounded-lg'><Image src={`/images/dive-sites/lhohi-caves/${n}.png`} alt={`Lhohi Caves — ${n}`} fill sizes='(max-width: 768px) 30vw, 16vw' className='object-cover transition hover:scale-105'/></a>)}</div>:site.name==='Wella Giri'?<div className='mt-3 grid grid-cols-3 gap-2'>{[2,4,7,6,1].map(n=><a key={n} href={`/images/dive-sites/wella-giri/${n}.png`} target='_blank' rel='noopener noreferrer' className='relative z-[2] aspect-square overflow-hidden rounded-lg'><Image src={`/images/dive-sites/wella-giri/${n}.png`} alt={`Wella Giri — ${n}`} fill sizes='(max-width: 768px) 30vw, 16vw' className='object-cover transition hover:scale-105'/></a>)}</div>:<div className='mt-3 grid grid-cols-3 gap-2'><div className='grid aspect-square place-items-center rounded-lg bg-[#073c50] p-2 text-center text-xs font-bold text-cyan-100'>TO BE LOKAWNDRED</div></div>}
            <Link href={base+'/destinations/maldives/'+maldivesGuideSites.find(item=>item.name===site.name)!.slug} className='relative z-[2] mt-6 inline-flex items-center gap-2 rounded-xl border border-white/50 px-5 py-3 font-semibold hover:bg-white/10'>{ru?'Подробнее о дайв-сайте':'View Full Dive-Site Guide'}<ArrowRight size={18}/></Link>
          </div></article>)}
      </div><p className='mt-6 text-sm leading-6 text-slate-400'>{ru?'Данные взяты с предоставленных схем. Глубина дна не является рекомендуемой глубиной погружения; уточняйте условия у местного дайв-центра.':'Details are taken from the supplied site diagrams. The seabed depth is not a recommended dive depth; confirm conditions with the local dive centre.'}</p>
    </section>
    <section id='dive-spots' className='mx-auto max-w-[1480px] px-6 py-16 md:px-10'>
      <p className='text-xs font-bold uppercase tracking-[.2em] text-cyan-200'>{ru ? 'ГИД ПО ДАЙВ-САЙТАМ' : 'DIVE DESTINATION GUIDE'}</p>
      <h2 className='mt-3 text-3xl font-extrabold md:text-4xl'>{ru ? 'Скоро на LokaWndr · Места для дайвинга на Мальдивах' : 'Coming to LokaWndr · Maldives Dive Destinations'}</h2>
      <p className='mt-4 max-w-3xl leading-8 text-slate-200'>{ru ? 'На Мальдивах множество атоллов: от спокойных рифов до каналов с сильным течением. Вот несколько известных районов для начала планирования.' : 'From sheltered reefs to current-swept channels, the Maldives offers different kinds of diving across its atolls. Start with these well-known areas.'}</p>
      <div className='mt-9 grid gap-5 md:grid-cols-2'>
        {[
          {name:ru?'Южный Ари (South Ari Atoll)':'South Ari Atoll',tag:ru?'Китовые акулы и рифы':'Whale sharks & reefs',detail:ru?'Известен встречами с китовыми акулами и разнообразными рифами. Наблюдения не гарантированы.':'Known for whale shark encounters and varied reef dives. Sightings are never guaranteed.'},
          {name:ru?'Северный Мале (North Malé Atoll)':'North Malé Atoll',tag:ru?'Рифы и затонувшие суда':'Reefs & wrecks',detail:ru?'Популярный район с рифами, затонувшими объектами и разнообразной морской жизнью.':'An accessible, popular area with reefs, wrecks and diverse marine life.'},
          {name:ru?'Южный Мале (South Malé Atoll)':'South Malé Atoll',tag:ru?'Каналы и дрейфовые погружения':'Channels & drift dives',detail:ru?'Канду и тила привлекают опытных дайверов. На некоторых сайтах бывает сильное течение.':'Channels and thilas appeal to experienced divers; some sites have strong currents.'},
          {name:ru?'Баа (Baa Atoll)':'Baa Atoll',tag:ru?'Манты и снорклинг':'Mantas & snorkeling',detail:ru?'Залив Ханифару известен сезонными скоплениями мант. В самом заливе дайвинг запрещён — посещение для снорклинга регулируется.':'Hanifaru Bay is known for seasonal manta gatherings. Scuba diving is prohibited inside the bay; regulated snorkeling visits are available.'},
          {name:ru?'Северный Ари (North Ari Atoll)':'North Ari Atoll',tag:ru?'Тила и рифовые акулы':'Thilas & reef sharks',detail:ru?'Fish Head — известный подводный риф с акулами и стаями рыб. Учитывайте глубину и течение.':'Fish Head is a well-known pinnacle for reef sharks and schooling fish; consider depth and currents.'}
        ].map((spot)=><article key={spot.name} className='rounded-2xl border border-white/15 bg-white/[.06] p-7'>
          <p className='text-xs font-bold uppercase tracking-widest text-cyan-200'>{spot.tag}</p><h3 className='mt-3 text-2xl font-bold'>{spot.name}</h3><p className='mt-3 leading-7 text-slate-200'>{spot.detail}</p>
        </article>)}
      </div>
      <p className='mt-7 max-w-4xl text-sm leading-6 text-slate-400'>{ru?'Сезон, погода и течения влияют на выбор дайв-сайта. Выбирайте погружения в рамках своей подготовки и с местным оператором.':'Season, weather and currents affect site selection. Dive within your training and follow a qualified local operator.'}</p>
      <p className='mt-4 text-sm text-cyan-100'>{ru?'Источники:':'Sources:'} <a className='underline' href='https://www.padi.com/diving-in/maldives/' target='_blank' rel='noopener noreferrer'>PADI Maldives</a> · <a className='underline' href='https://blog.padi.com/best-maldives-atolls-scuba-diving/' target='_blank' rel='noopener noreferrer'>PADI Atoll Guide</a> · <a className='underline' href='https://www.padi.com/dive-site/maldives/hanifaru-bay/' target='_blank' rel='noopener noreferrer'>Hanifaru Bay</a></p>
    </section>
      <section aria-labelledby='dhaalu-planning' className='mx-auto max-w-[1480px] px-6 py-12 md:px-10'>
      <div className='rounded-3xl border border-cyan-200/20 bg-[#0a3c50] p-7 md:p-10'>
        <p className='text-xs font-bold uppercase tracking-widest text-cyan-200'>{ru?'ПЛАНИРОВАНИЕ ПОГРУЖЕНИЙ':'PLAN YOUR DIVES'}</p>
        <h2 id='dhaalu-planning' className='mt-3 text-3xl font-bold'>{ru?'Дайвинг на атолле Даалу: рифы, вершины и навесы':'Dhaalu Atoll diving guide: reefs, pinnacles and overhangs'}</h2>
        <p className='mt-4 max-w-4xl leading-8 text-slate-200'>{ru?'Район Vilu Reef на атолле Даалу объединяет разные типы погружений. Здесь можно исследовать коралловые рифы, стены с навесами и подводные вершины. Выбирайте дайв-сайт с учётом глубины, течения и опыта.':'Around Vilu Reef in Dhaalu Atoll, dive sites range from coral-rich reefs and walls with overhangs to submerged pinnacles. Compare depth, current and your experience before planning a dive.'}</p>
        <div className='mt-7 grid gap-5 md:grid-cols-3'>
          {[
            {slug:'lhohi-caves',name:'Lhohi Caves',en:'Reef overhangs occur at approximately 7–20 m. Avoid enclosed spaces without specialist training.',ru:'Рифовые навесы находятся примерно на 7–20 м. Не заходите в замкнутые пространства без специальной подготовки.'},
            {slug:'wella-giri',name:'Wella Giri',en:'A submerged pinnacle with notable reef life around 10–20 m; current can vary from slow to strong.',ru:'Подводная вершина с богатой рифовой жизнью на 10–20 м; течение может быть от слабого до сильного.'},
            {slug:'yuki-reef',name:'Yuki Reef',en:'A reef wall with slopes and overhangs; look for schooling fish and occasional reef wildlife.',ru:'Рифовая стена со склонами и навесами; здесь встречаются стаи рыб и другие морские обитатели.'}
          ].map(site=><Link key={site.slug} href={base+'/destinations/maldives/'+site.slug} className='group rounded-2xl border border-white/20 bg-white/[.05] p-5 transition hover:border-cyan-200/60'><h3 className='font-bold text-white'>{site.name}<ArrowRight size={16} className='ml-2 inline transition group-hover:translate-x-1'/></h3><p className='mt-2 text-sm leading-6 text-slate-200'>{ru?site.ru:site.en}</p></Link>)}
        </div>
        <p className='mt-6 max-w-4xl text-sm leading-7 text-slate-300'>{ru?'Время в пути от Vilu Reef и условия указаны ориентировочно. Уточняйте их у местного дайв-центра; встречи с животными не гарантированы.':'Boat times from Vilu Reef and dive conditions are approximate. Confirm them with the local dive centre; wildlife sightings are never guaranteed.'}</p>
        <div className='mt-5 flex flex-wrap gap-4'><Link href={base+'/blog/diving-in-dhaalu-atoll'} className='font-semibold text-cyan-100 underline underline-offset-4'>{ru?'Личный опыт погружений на атолле Даалу':'Read first-hand diving experiences in Dhaalu Atoll'}</Link><Link href={base+'/destinations/maldives/udhdhoo-reef'} className='font-semibold text-cyan-100 underline underline-offset-4'>{ru?'Посмотреть Udhdhoo Reef':'Explore Udhdhoo Reef'}</Link></div>
      </div>
    </section>
<section aria-label={ru ? 'Читайте истории о Мальдивах' : 'Explore Maldives diving stories'} className='mx-auto max-w-[1480px] px-6 py-12 md:px-10'>
    <h2 className='text-2xl font-bold md:text-3xl'>{ru ? 'Читайте истории о Мальдивах' : 'Explore Maldives diving stories'}</h2>
    <div className='mt-6 grid gap-4 md:grid-cols-2'>
      <Link href={base + '/blog/diving-in-dhaalu-atoll'} className='group flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/[.06] p-6 transition hover:border-cyan-300/60 hover:bg-white/[.1]'><span className='font-semibold text-white'>{ru ? 'Дайвинг на атолле Даалу' : 'Diving in Dhaalu Atoll'}</span><ArrowRight aria-hidden='true' size={20} className='shrink-0 transition group-hover:translate-x-1'/></Link>
      <Link href={base + '/blog/maldives-manta-rays-dolphins-snorkeling'} className='group flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/[.06] p-6 transition hover:border-cyan-300/60 hover:bg-white/[.1]'><span className='font-semibold text-white'>{ru ? 'Манты, дельфины и снорклинг на Мальдивах' : 'Manta Rays, Dolphins & Snorkeling in the Maldives'}</span><ArrowRight aria-hidden='true' size={20} className='shrink-0 transition group-hover:translate-x-1'/></Link>
    </div>
  </section>
    <LokaVideoSection locale={locale} videos={maldivesVideos} title={ru?'Видео о Мальдивах':'Snorkeling & Diving Videos from the Maldives'}/>
  <section className='bg-[#03283b] px-6 py-16 md:px-10'>
      <div className='mx-auto grid max-w-[1480px] items-center gap-9 md:grid-cols-2'>
        <div className='relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/20'>
          <Image src='/images/scuba-intro.webp' alt='Underwater diving photography from the LokaWndr gallery' fill sizes='(max-width: 768px) 100vw, 50vw' className='object-cover'/>
        </div>
        <div><h2 className='text-3xl font-extrabold md:text-4xl'>{t.story}</h2><p className='mt-5 max-w-xl leading-8 text-slate-200'>{t.storyText}</p>
          <a href='https://www.youtube.com/@lokawndr' target='_blank' rel='noopener noreferrer' className='mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-[#062536]'><Play size={18}/>{t.watch}</a>
        </div>
      </div>
    </section>
    <section className='mx-auto max-w-[1480px] px-6 py-16 md:px-10'>
      <div className='rounded-2xl border border-white/20 bg-[#0a3c50] p-8 md:p-12'>
        <h2 className='text-3xl font-extrabold'>{t.plan}</h2><p className='mt-4 max-w-2xl leading-7 text-slate-200'>{t.planText}</p>
        <div className='mt-7 flex flex-wrap gap-4'>
          <Link href={base+'/contact'} className='inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-[#062536]'><Mail size={18}/>{t.contact}</Link>
          <a href={base+'/destinations/thailand'} className='inline-flex items-center gap-2 rounded-xl border border-white/50 px-6 py-3 font-bold'>{ru?'Исследовать Таиланд':'Explore Thailand'}<ArrowRight size={18}/></a>
        </div>
      </div>
      <p className='mt-6 text-xs text-slate-400'>{t.note}</p>
    </section>
  </main><Footer/></>
}
