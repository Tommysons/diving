import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPublishedVideos } from '@/lib/publishedVideos'
import { thumbnail } from '@/lib/data/videoLibrary'
import { WatchVideo } from '@/components/VideoLibrary'
import { cache } from 'react'
export const dynamic='force-dynamic'
const catalog=cache(getPublishedVideos)
type Props={params:Promise<{slug:string}>}
async function findVideo(params:Props['params']){const {slug}=await params;const video=(await catalog()).find(v=>v.slug===slug);if(!video)notFound();return video}
export async function generateMetadata({params}:Props):Promise<Metadata>{const v=await findVideo(params);const path='/videos/'+v.slug;const title=({'3Ee3Md1R16A':'Manta Ray Snorkeling in South Ari Atoll','Aqj2hctqOFM':'Maldives Marine Life on GoPro','qMadZd0RqRs':'Dolphins, Reef Shark & Turtle in the Maldives'} as Record<string,string>)[v.id]||v.title;const description=v.seo?.en||title;return {title,description,alternates:{canonical:path,languages:{en:path,ru:'/ru'+path}},openGraph:{title,description,images:[thumbnail(v.id)],url:path}}}
export default async function Page({params}:Props){return <WatchVideo video={await findVideo(params)} videos={await catalog()} ru={false}/>}
