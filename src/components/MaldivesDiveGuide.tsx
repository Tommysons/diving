import { readGallery } from '@/lib/mediaGallery'
import DiveGuideLayout, { type DiveGuide } from '@/components/DiveGuideLayout'
import { maldivesGuideSites, maldivesGuideNeighbors } from '@/lib/data/maldivesGuides'

type Site = (typeof maldivesGuideSites)[number]
export default async function MaldivesDiveGuide({site,locale}:{site:Site;locale:'en'|'ru'}) {
 const ru=locale==='ru',base=ru?'/ru':'',neighbors=maldivesGuideNeighbors(site.slug,locale)!
 const udhdhoo=site.slug==='udhdhoo-reef'
 const wella=site.slug==='wella-giri'
 const lhohi=site.slug==='lhohi-caves'
 const yuki=site.slug==='yuki-reef'
 const napoleon=site.slug==='napoleon-reef'
 const bandidhoo=site.slug==='bandidhoo-giri'
 const kermit=site.slug==='kermit-corner'
 const azmee=site.slug==='azmee-corner'
 const velavaruKandu=site.slug==='velavaru-kandu'
 const photos=azmee?['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>`/images/dive-sites/azmee-corner/${n}.webp`):velavaruKandu?['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>`/images/dive-sites/velavaru-kandu/${n}.webp`):kermit?['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>`/images/dive-sites/kermit-corner/${n}.webp`):napoleon?['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>`/images/dive-sites/napoleon-reef/${n}.webp`):udhdhoo?[1,2,3,4,5].map(n=>`/images/dive-sites/udhdhoo/reef-${n}.webp`):bandidhoo?['cover','gallery-1','gallery-2','gallery-3','gallery-4'].map(n=>`/images/dive-sites/bandidhoo-giri/${n}.webp`):yuki?[4,1,2,3,5].map(n=>`/images/dive-sites/yuki-reef/${n}.webp`):wella?[2,4,7,6,1].map(n=>`/images/dive-sites/wella-giri/${n}.png`):lhohi?[2,7,4,5,3].map(n=>`/images/dive-sites/lhohi-caves/${n}.png`):[]
 const published=await readGallery('/destinations/maldives/'+site.slug).then(g=>g.published?g:null).catch(()=>null)
 const questions: Record<string, {en:[string,string][],ru:[string,string][]}> = {
  'udhdhoo-reef': {en:[['What are the conditions at Udhdhoo Reef?','Charted seabed depth is 3–35 m, current low to moderate and visibility 10–15+ m. Confirm conditions locally.'],['What marine life might I see?','Fusiliers, reef fish, moray eels, lobsters and occasional whitetip reef sharks. Sightings are never guaranteed.']],ru:[['Какие условия на Udhdhoo Reef?','Глубина дна 3–35 м, течение слабое или умеренное, видимость 10–15+ м. Уточняйте условия перед погружением.'],['Каких морских обитателей можно увидеть?','Фузилёры, рифовые рыбы, мурены, лобстеры и иногда белопёрые рифовые акулы. Встречи не гарантированы.']]},
  'azmee-corner': {
   en:[['What is Azmee Corner like?','A long reef wall with coral formations and overhangs reaches a maximum depth of about 30 m. Look for small reef life, turtles, moray eels and batfish; sightings are not guaranteed.'],['What conditions should I expect?','Visibility is around 7–10+ m and the current is slow to moderate. The boat trip from Vilu Reef is about 15 minutes. Follow your instructor or guide and avoid entering overhead spaces without suitable training and equipment.']],
   ru:[['Что представляет собой Azmee Corner?','Протяжённая рифовая стенка с кораллами и навесами достигает глубины около 30 м. Здесь можно встретить мелких морских обитателей, черепах, мурен и платаксов; встречи не гарантированы.'],['Какие условия ожидать?','Видимость около 7–10+ м, течение слабое или умеренное. Поездка на лодке от Vilu Reef занимает около 15 минут. Следуйте указаниям инструктора или гида и не заплывайте в закрытые пространства без подходящей подготовки и снаряжения.']]
  },
  'napoleon-reef': {
   en:[['What is the dive like at Napoleon Reef?','Follow a long reef wall with coral formations and overhangs, starting at around 3 m and dropping to 30–35 m. Fusiliers, turtles and Napoleon wrasse may be seen; sightings are not guaranteed.'],['What should I know about conditions and the harbour?','Visibility is reported at 7–10+ m and current can be slow to strong. Boat traffic near the harbour makes shallow water hazardous; plan the route and ascent with a local guide and avoid surfacing in the boat channel.']],
   ru:[['Как проходит погружение на Napoleon Reef?','Маршрут проходит вдоль протяжённой стенки с кораллами и навесами: риф начинается примерно с 3 м и уходит до 30–35 м. Здесь можно встретить фузилёров, черепах и рыбу-наполеона; встречи не гарантированы.'],['Что нужно знать об условиях и гавани?','Видимость составляет 7–10+ м, течение бывает от слабого до сильного. Из-за движения лодок мелководье у гавани опасно: согласуйте маршрут и всплытие с местным гидом и не всплывайте в судоходном канале.']]
  },
  'kermit-corner': {
   en:[['What are the conditions at Kermit Corner?','The reef depth is approximately 5–25 m and visibility is 10 m or more. Currents can flow in either direction and become stronger around the corner. The boat ride from Vilu Reef is about 35 minutes; confirm conditions locally.'],['What might I see during the dive?','The sloping reef has coral blocks and attracts feeding predators. Look for fusiliers, turtles, reef sharks, eagle rays and moray eels; sightings are not guaranteed.']],
   ru:[['Какие условия на Kermit Corner?','Глубина рифа около 5–25 м, видимость — 10 м и более. Течение может идти в обоих направлениях и усиливаться у мыса. Путь на лодке от Vilu Reef занимает около 35 минут; уточняйте условия на месте.'],['Кого можно встретить во время погружения?','На рифовом склоне есть коралловые блоки, а хищники приходят сюда кормиться. Можно встретить фузилёров, черепах, рифовых акул, орляковых скатов и мурен; встречи не гарантированы.']]
  },
  'velavaru-kandu': {
   en:[['What is the dive like at Velavaru Kandu?','The dive follows a reef wall with small overhangs on a drift. Listed depths are 2–30 m; the boat trip from Vilu Reef takes approximately 7–10 minutes.'],['Is Velavaru Kandu suitable for beginners?','It can be enjoyable for newer divers when conditions are suitable and a local instructor or guide approves the plan. Currents can be moderate to strong and visibility is 10 m or more; check conditions before diving. Batfish, fusiliers and turtles may be seen, but sightings are not guaranteed.']],
   ru:[['Как проходит погружение на Velavaru Kandu?','Это дрифт-погружение вдоль рифовой стенки с небольшими навесами. Указанная глубина — 2–30 м, путь на лодке от Vilu Reef занимает примерно 7–10 минут.'],['Подходит ли Velavaru Kandu новичкам?','Сайт может понравиться начинающим при подходящих условиях и после согласования плана с местным инструктором или гидом. Течение бывает от умеренного до сильного, видимость — 10 м и более; проверяйте условия перед погружением. Можно встретить платаксов, фузилёров и черепах, но встречи не гарантированы.']]
  },
  'bandidhoo-giri': {
   en:[['What is the depth at Bandidhoo Giri?','The pinnacle rises from about 35 m to 2 m below the surface. Dive within your certification and experience.'],['What conditions should I expect?','Visibility is around 10 m or more, currents range from slow to strong, and the boat ride takes about 30 minutes. Confirm conditions locally.']],
   ru:[['Какая глубина на Bandidhoo Giri?','Вершина поднимается с глубины около 35 м до 2 м от поверхности. Учитывайте уровень подготовки.'],['Какие условия на дайв-сайте?','Видимость около 10 м и более, течение от слабого до сильного, путь на лодке около 30 минут. Уточняйте условия на месте.']]
  },
  'wella-giri': {
   en:[['What depths are most interesting at Wella Giri?','The pinnacle ranges from approximately 4–30 m, while the guide highlights coral formations and reef life around 10–20 m. Choose a depth within your training.'],['What conditions should I expect?','Reported visibility is around 10–15 m and currents range from slow to strong. The boat ride from Vilu Reef is approximately 25 minutes; confirm conditions before departure.']],
   ru:[['На какой глубине интереснее всего Wella Giri?','Подводная вершина расположена примерно на глубине 4–30 м, а кораллы и рифовая жизнь особенно интересны на 10–20 м. Выбирайте глубину по уровню подготовки.'],['Какие условия на дайв-сайте?','Видимость обычно около 10–15 м, течение от слабого до сильного. Путь на лодке от Vilu Reef занимает примерно 25 минут; уточняйте условия перед выходом.']]
  },
  'lhohi-caves': {
   en:[['At what depth are the overhangs?','Lhohi Caves has overhangs at approximately 7–20 m. Some run a considerable distance along the reef.'],['Is it safe to swim inside the caves?','Do not enter enclosed spaces without appropriate training, equipment and guidance. Currents are reported as slow to moderate, but conditions can change.']],
   ru:[['На какой глубине находятся навесы?','На Lhohi Caves навесы расположены примерно на 7–20 м. Некоторые тянутся вдоль рифа на значительное расстояние.'],['Можно ли заплывать внутрь пещер?','Не входите в замкнутые пространства без специальной подготовки, оборудования и сопровождения. Течение обычно слабое или умеренное, но условия меняются.']]
  },
  'yuki-reef': {
   en:[['What is the underwater terrain at Yuki Reef?','Yuki Reef features a wall, sloping sections and overhangs, with a listed reef depth of approximately 5–35 m.'],['What marine life might I see?','The guide mentions lobsters, reef fish and schools of fusiliers, with occasional turtles or reef sharks. Sightings are not guaranteed.']],
   ru:[['Какой рельеф у Yuki Reef?','Здесь есть рифовая стена, склоны и навесы. Указанная глубина рифа составляет примерно 5–35 м.'],['Каких морских обитателей можно увидеть?','В гиде упоминаются лобстеры, рифовые рыбы и стаи фузилёров, иногда черепахи и рифовые акулы. Встречи не гарантированы.']]
  }
 }
 const fallback: {en:[string,string][],ru:[string,string][]} = {
  en:[[`What should I know before diving ${site.name}?`,`The listed site depth is ${site.depth}. Confirm the current, visibility and a suitable dive plan with a local dive centre.`],[`What is ${site.name} like?`,site.en]],
  ru:[[`Что нужно знать перед погружением на ${site.name}?`,`Указанная глубина — ${site.depth}. Уточните течение, видимость и подходящий план погружения в местном дайв-центре.`],[`Что представляет собой ${site.name}?`,site.ru]]
 }
 const faq=(questions[site.slug] ?? fallback)[locale].map(([question,answer])=>({question,answer}))
 const guide:DiveGuide={
  faqs:faq,
  video: site.slug === 'azmee-corner' ? { href: 'https://www.youtube.com/watch?v=v5j3utsgwOo', title: 'Snorkeling in the Azmee Corner' } : undefined,
  name:site.name,intro:udhdhoo?(ru?'Кораллы, рифовые рыбы и подводные впечатления в районе Vilu Reef.':'Corals, reef fish and underwater encounters in the Vilu Reef area.'):bandidhoo?(ru?'Подводная вершина с кораллами и навесами.':'A coral-rich underwater pinnacle with overhangs.'):yuki?(ru?'Рифовая стена со склонами, навесами и морской жизнью.':'A reef wall with slopes, overhangs and marine life.'):lhohi?(ru?'Риф с длинными навесами на глубинах от 7 до 20 метров.':'A reef with long overhangs between 7 and 20 metres.'):wella?(ru?'Подводная гора с яркой жизнью на глубине 10–20 метров.':'An underwater mountain with vibrant reef life at 10–20 metres.'):(ru?'Дайв-сайт в районе Vilu Reef на Мальдивах.':'A dive site in the Vilu Reef area of the Maldives.'),description:site[locale],cover:published?.cover?.url||((udhdhoo||wella||lhohi||yuki||bandidhoo||napoleon||kermit||velavaruKandu||azmee)?photos[0]:undefined),coverAlt:published?.cover?.[ru?'altRu':'altEn'],photoAlts:Object.fromEntries((published?.photos||[]).map(p=>[p.url,p[ru?'altRu':'altEn']])),photos:published?published.photos.map(p=>p.url):photos,destination:'maldives',locale,
  conditions:[{label:azmee?(ru?'Максимальная глубина рифа':'Maximum reef depth'):(ru?'Глубина рифа':'Reef depth'),value:azmee?'30 m':site.depth},{label:ru?'Течение':'Current',value:velavaruKandu?(ru?'Умеренное–сильное':'Moderate–strong'):(udhdhoo||lhohi||yuki||azmee)?(ru?'Слабое–умеренное':'Slow–moderate'):(wella||bandidhoo||napoleon||kermit)?(ru?'Слабое–сильное':'Slow–strong'):(ru?'Уточняйте':'Check locally')},{label:ru?'Видимость':'Visibility',value:udhdhoo?(ru?'10–15+ м':'10–15+ m'):(napoleon||azmee)?(ru?'7–10+ м':'7–10+ m'):(bandidhoo||kermit||velavaruKandu)?(ru?'10+ м':'10+ m'):(wella||lhohi)?(ru?'10–15 м':'10–15 m'):(ru?'Уточняйте':'Check locally')},...(String(site.boat)==='—'?[]:[{label:ru?'От Vilu Reef на лодке':'Boat from Vilu Reef',value:ru?`Около ${site.boat} минут`:`About ${site.boat} minutes`}])],
  backHref:`${base}/destinations/maldives#vilu-sites`,mapHref:`${base}/destinations/maldives#vilu-sites`,...neighbors,
 }
 return <DiveGuideLayout guide={guide}/>
}
