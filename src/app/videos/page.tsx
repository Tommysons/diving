import { getPublishedVideos } from '@/lib/publishedVideos'
export const dynamic='force-dynamic'
import type { Metadata } from 'next'
import { VideoLibrary } from '@/components/VideoLibrary'
export const metadata:Metadata={title:"Ocean Adventure Videos",description:"Watch original LokaWndr scuba diving and snorkeling videos from Thailand and the Maldives, featuring marine life and underwater adventures.",alternates:{canonical:'/videos',languages:{en:'/videos',ru:'/ru/videos'}}}
export default async function Page(){return <VideoLibrary videos={await getPublishedVideos()} ru={false}/>}
