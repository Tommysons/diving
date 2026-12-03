import { withMediaMutation } from '@/lib/mediaMutation'
import { NextRequest,NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/adminBookings'
import { validGalleryPage,readGallery,originalPhotos,galleryTargets } from '@/lib/mediaGallery'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
 if(!await requireAdmin())return NextResponse.json({error:'Forbidden'},{status:403})
 const page=req.nextUrl.searchParams.get('page')
 if(!page)return NextResponse.json(galleryTargets.map(({page,name,country,destination,activity})=>({page,name,country,destination,activity})))
 if(!validGalleryPage(page))return NextResponse.json({error:'Unsupported page'},{status:400})
 try{return NextResponse.json(await readGallery(page))}catch{return NextResponse.json({error:'Gallery unavailable'},{status:503})}
}
export async function POST(req:NextRequest){
 if(!await requireAdmin()||req.headers.get('origin')!==req.nextUrl.origin)return NextResponse.json({error:'Forbidden'},{status:403})
 try{
 const {page,ids,coverId}=await req.json()
 if(!validGalleryPage(page)||!Array.isArray(ids)||ids.length<1||ids.length>30||ids.some(id=>typeof id!=='string'||(!/^[a-f0-9]{24}$/.test(id)&&!originalPhotos(page).some(p=>p.id===id)))||new Set(ids).size!==ids.length||typeof coverId!=='string'||!ids.includes(coverId))return NextResponse.json({error:'Invalid gallery selection'},{status:400})
 const outcome=await withMediaMutation(async(db,session)=>{
 const rows=await db.collection('media_library').find({_id:{$in:ids.filter((id:string)=>/^[a-f0-9]{24}$/.test(id)).map((id:string)=>new ObjectId(id))}},{session}).toArray()
 if(rows.some(row=>row.deletionPending||row.deletedAt))return false
 const photos=ids.map((id:string)=>{const original=originalPhotos(page).find(p=>p.id===id);if(original)return original;const r=rows.find(x=>String(x._id)===id);if(!r)throw Error('Missing image');const u=new URL(r.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.public.blob.vercel-storage.com'))throw Error('Invalid image');return {url:u.href,altEn:String(r.altEn),altRu:String(r.altRu)}})
 await db.collection('media_galleries').updateOne({page},{$set:{fullGallery:true,ids,photos,coverId,cover:photos[ids.indexOf(coverId)],updatedAt:new Date()}},{upsert:true,session})
 return true
 })
 if(!outcome)return NextResponse.json({error:'An image is being deleted. Reload the gallery before publishing.'},{status:409})
 revalidatePath(page);revalidatePath('/ru'+page);revalidatePath('/atlas');revalidatePath('/ru/atlas')
 if(page.startsWith('/divesites/')){revalidatePath('/destinations/thailand');revalidatePath('/ru/destinations/thailand')}
 if(page.startsWith('/destinations/maldives/')){revalidatePath('/destinations/maldives');revalidatePath('/ru/destinations/maldives')}
 return NextResponse.json({success:true})
 }catch{return NextResponse.json({error:'Unable to publish gallery'},{status:503})}
}
