export const dynamic='force-dynamic'
import PublishedDiveGuide from '@/components/PublishedDiveGuide'
import { publishedDiveAt } from '@/lib/publishedContent'
import { readGallery } from '@/lib/mediaGallery'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { publishedDiveSites } from '@/lib/data/diveSites'
import KohTaoDiveGuide from '@/components/KohTaoDiveGuide'

type Props = { params: Promise<{ slug: string }> }
export function generateStaticParams() { return publishedDiveSites.map(({slug})=>({slug})) }
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const {slug}=await params, site=publishedDiveSites.find(s=>s.slug===slug)
 if(!site){ const content=await publishedDiveAt('/divesites/'+slug); if(!content)return {}; const data=content.en; return {title:data.title,description:data.seo,alternates:{canonical:content.path,languages:{en:content.path,ru:`/ru${content.path}`}},openGraph:{type:'article',title:data.title,description:data.seo,url:content.path,images:[{url:content.cover,alt:data.title}]}} }
 const path=`/divesites/${site.slug}`
 const galleryCover=await readGallery(path).then(g=>g.cover).catch(()=>null)
 return {title:`${site.name} Dive Site | Koh Tao`,description:site.shortDescription,alternates:{canonical:path,languages:{en:path,ru:`/ru${path}`}},openGraph:{type:'article',title:`${site.name} Dive Site | LokaWndr`,description:site.shortDescription,url:path,...((galleryCover?.url||site.imageUrl)?{images:[{url:galleryCover?.url||site.imageUrl!,alt:galleryCover?.altEn||`${site.name} dive site in Koh Tao`}]}:{})}}
}
export default async function Page({params}:Props) {
 const {slug}=await params, site=publishedDiveSites.find(s=>s.slug===slug)
 if(!site) { const content=await publishedDiveAt('/divesites/'+slug); if(!content)notFound(); return <PublishedDiveGuide content={content} locale='en'/> }
 return <KohTaoDiveGuide site={site} locale='en'/>
}
