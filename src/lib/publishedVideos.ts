import 'server-only'
import clientPromise from '@/lib/mongodb'
import { libraryVideos } from '@/lib/data/videoLibrary'
import { videoSeo } from '@/lib/data/videoSeo'
export type PublishedVideo = (typeof libraryVideos)[number] & {titleRu?:string; seo?:{en:string;ru:string;uploadDate:string;duration:string;related?:string}}
export async function videoCollection(){return (await clientPromise).db(process.env.MONGODB_DB||'scuba_booking').collection('published_videos')}
const localizedTitles: Record<string,string> = {
  "3Ee3Md1R16A": "Снорклинг с мантой на атолле Южный Ари",
  "Aqj2hctqOFM": "Подводный мир Мальдив на GoPro",
  "qMadZd0RqRs": "Дельфины, рифовая акула и черепаха на Мальдивах",
  "A83GuC7Rry4": "Дайвинг на атолле Даалу, Мальдивы",
  "ZnC4xG3lMlk": "Снорклинг с мантами и китовой акулой",
  "v5j3utsgwOo": "Снорклинг на рифе Azmee Corner",
  "qjmaeHgSXAE": "Океан моими глазами: Мальдивы",
  "HeblxqUwoEM": "Возвращение к дайвингу на Ко Тао",
  "PWU7G37iXtM": "Мои первые погружения на Ко Тао",
  "8qt0x0oU4hw": "Дайвинг на Chumphon Pinnacle",
  "uq8XEMwVs6I": "Дайвинг на Southwest Pinnacle",
  "OEkEryRDFtM": "Подводный мир White Rock, Ко Тао",
  "dclxFrsdWVY": "Погружение к затонувшему HTMS Sattakut",
  "ucQOhcQAPkQ": "Дайвинг на затонувшем корабле 313",
  "kgGqFdnqAwM": "Почему я люблю обучать дайвингу",
  "qcc3i3AIxMw": "Почему я выбрал профессию дайвера",
  "LNj_6UeX8RM": "Тест обновления GoPro под водой",
  "Kdr_EgOgCkg": "Минута подводных впечатлений на Мальдивах"
}
export async function getPublishedVideos():Promise<PublishedVideo[]>{
 const original:PublishedVideo[]=libraryVideos.map(v=>({...v,title:v.id==='PWU7G37iXtM'?'My First Dives in Koh Tao (Russian narration)':v.title,titleRu:localizedTitles[v.id],seo:videoSeo[v.id]}))
 const rows=await (await videoCollection()).find({}).sort({updatedAt:-1}).toArray()
 const added:PublishedVideo[]=rows.filter(r=>r.status==='published').map(r=>({id:String(r.youtubeId),slug:String(r.slug),title:String(r.titleEn),titleRu:String(r.titleRu),region:String(r.region),seo:{en:String(r.bodyEn),ru:String(r.bodyRu),uploadDate:String(r.uploadDate),duration:String(r.duration),related:videoSeo[String(r.youtubeId)]?.related}}))
 return [...added,...original.filter(v=>!rows.some(a=>a.youtubeId===v.id))]
}
