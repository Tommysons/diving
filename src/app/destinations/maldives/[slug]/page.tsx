export const dynamic='force-dynamic'
import PublishedDiveGuide from '@/components/PublishedDiveGuide'
import { publishedDiveAt } from '@/lib/publishedContent'
import { readGallery } from '@/lib/mediaGallery'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import MaldivesDiveGuide from '@/components/MaldivesDiveGuide'
import { publishedMaldivesGuideSites } from '@/lib/data/maldivesGuides'

type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return publishedMaldivesGuideSites.filter(s=>s.slug!=='udhdhoo-reef').map(({slug})=>({slug}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params,site=publishedMaldivesGuideSites.find(s=>s.slug===slug&&s.slug!=='udhdhoo-reef')
 if(!site){ const content=await publishedDiveAt('/destinations/maldives/'+slug); if(!content)return {}; const data=content.en; return {title:data.title,description:data.seo,alternates:{canonical:content.path,languages:{en:content.path,ru:`/ru${content.path}`}},openGraph:{type:'article',title:data.title,description:data.seo,url:content.path,images:[{url:content.cover,alt:data.title}]}} }
 const path=`/destinations/maldives/${site.slug}`
 const galleryCover=await readGallery(path).then(g=>g.cover).catch(()=>null)
 const indexable=['wella-giri','lhohi-caves','yuki-reef','bandidhoo-giri','napoleon-reef','kermit-corner','velavaru-kandu','azmee-corner'].includes(site.slug)
 const description=site.slug==='napoleon-reef'?"Explore Napoleon Reef in Dhaalu Atoll: a long reef wall with overhangs, depths of 3–35 m and a five-minute boat ride from Vilu Reef.":site.slug==='bandidhoo-giri'?'Explore Bandidhoo Giri in Dhaalu Atoll, Maldives: a coral-rich underwater pinnacle with overhangs and depths of 2–35 m.':site.en
 const canonical=path
 const image=galleryCover?.url||(site.slug==='azmee-corner'?'/images/dive-sites/azmee-corner/cover.webp':site.slug==='velavaru-kandu'?'/images/dive-sites/velavaru-kandu/cover.webp':site.slug==='kermit-corner'?'/images/dive-sites/kermit-corner/cover.webp':site.slug==='napoleon-reef'?'/images/dive-sites/napoleon-reef/cover.webp':indexable?site.slug==='bandidhoo-giri'?'/images/dive-sites/bandidhoo-giri/cover.webp':site.slug==='yuki-reef'?'/images/dive-sites/yuki-reef/4.webp':site.slug==='wella-giri'?'/images/dive-sites/wella-giri/2.png':'/images/dive-sites/lhohi-caves/2.png':undefined)
 return {title:`${site.name} Dive Site Guide | Dhaalu Atoll, Maldives`,description,robots:{index:indexable,follow:true},alternates:{canonical,languages:{en:path,ru:`/ru${path}`}},openGraph:{type:'article',title:`${site.name} Diving Guide | Maldives`,description,url:canonical,...(image?{images:[{url:image,alt:galleryCover?.altEn||`${site.name} underwater reef in Dhaalu Atoll` }]}:{})}}
}
export default async function Page({params}:Props){
 const {slug}=await params,site=publishedMaldivesGuideSites.find(s=>s.slug===slug&&s.slug!=='udhdhoo-reef')
 if(!site){ const content=await publishedDiveAt('/destinations/maldives/'+slug); if(!content)notFound(); return <PublishedDiveGuide content={content} locale='en'/> }
 return <MaldivesDiveGuide site={site} locale='en'/>
}
