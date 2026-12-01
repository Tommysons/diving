import { readGallery } from '@/lib/mediaGallery'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { publishedDiveSitesRU } from '@/lib/data/diveSites'
import KohTaoDiveGuide from '@/components/KohTaoDiveGuide'

type Props = { params: Promise<{ slug: string }> }
export function generateStaticParams() { return publishedDiveSitesRU.map(({slug})=>({slug})) }
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const {slug}=await params, site=publishedDiveSitesRU.find(s=>s.slug===slug)
 if(!site) return {}
 const path=`/divesites/${site.slug}`
 const galleryCover=await readGallery(path).then(g=>g.cover).catch(()=>null)
 return {title:`${site.name} — дайв-сайт Ко Тао`,description:site.shortDescription,alternates:{canonical:`/ru${path}`,languages:{en:path,ru:`/ru${path}`}},openGraph:{type:'article',title:`${site.name} — дайв-сайт | LokaWndr`,description:site.shortDescription,url:`/ru${path}`,...((galleryCover?.url||site.imageUrl)?{images:[{url:galleryCover?.url||site.imageUrl!,alt:galleryCover?.altRu||`${site.name} — дайв-сайт на Ко Тао`}]}:{})}}
}
export default async function Page({params}:Props) {
 const {slug}=await params, site=publishedDiveSitesRU.find(s=>s.slug===slug)
 if(!site) notFound()
 return <KohTaoDiveGuide site={site} locale='ru'/>
}
