import { NextRequest,NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import { bookingDb,requireAdmin } from '@/lib/adminBookings'
import { validGalleryPage,readGallery } from '@/lib/mediaGallery'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
 if(!await requireAdmin())return NextResponse.json({error:'Forbidden'},{status:403})
 const page=req.nextUrl.searchParams.get('page')
 if(!validGalleryPage(page))return NextResponse.json({error:'Unsupported page'},{status:400})
 try{return NextResponse.json(await readGallery(page))}catch{return NextResponse.json({error:'Gallery unavailable'},{status:503})}
}
export async function POST(req:NextRequest){
 if(!await requireAdmin()||req.headers.get('origin')!==req.nextUrl.origin)return NextResponse.json({error:'Forbidden'},{status:403})
 try{
 const {page,ids,coverId}=await req.json()
 if(!validGalleryPage(page)||!Array.isArray(ids)||ids.length>30||ids.some(id=>typeof id!=='string'||!/^[a-f0-9]{24}$/.test(id))||new Set(ids).size!==ids.length||typeof coverId!=='string'||(coverId&&!ids.includes(coverId)))return NextResponse.json({error:'Invalid gallery selection'},{status:400})
 const db=await bookingDb()
 const rows=await db.collection('media_library').find({_id:{$in:ids.map(id=>new ObjectId(id))}}).toArray()
 const photos=ids.map(id=>{const r=rows.find(x=>String(x._id)===id);if(!r)throw Error('Missing image');const u=new URL(r.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.public.blob.vercel-storage.com'))throw Error('Invalid image');return {url:u.href,altEn:String(r.altEn),altRu:String(r.altRu)}})
 await db.collection('media_galleries').updateOne({page},{$set:{ids,photos,coverId,cover:coverId?photos[ids.indexOf(coverId)]:null,updatedAt:new Date()}},{upsert:true})
 revalidatePath(page);revalidatePath('/ru'+page)
 return NextResponse.json({success:true})
 }catch{return NextResponse.json({error:'Unable to publish gallery'},{status:503})}
}
