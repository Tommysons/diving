import { withMediaMutation } from '@/lib/mediaMutation'
import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { bookingDb, requireAdmin } from '@/lib/adminBookings'
import { containsMediaUrl } from '@/lib/mediaReferences'

export const dynamic = 'force-dynamic'
const kinds = ['country','destination','dive-site','activity','dive-trip','blog','video','location']
const fields = ['titleEn','titleRu','bodyEn','bodyRu','slug','country','destination','activity','mediaUrl','youtubeUrl','price','currency','depth','reefDepthMin','reefDepthMax','visibility','current','latitude','longitude','capacity','dates','itinerary','seoEn','seoRu','gallery','depthRu','currentRu','visibilityRu','boat','boatRu','stayType','stayName','stayLocation','stayEn','stayRu','stayGallery','stayCover','nights','dives','rooms','mealsEn','mealsRu','singlePrice','doublePrice','extrasEn','extrasRu','inclusionsEn','inclusionsRu','itineraryRu','videoGallery','faqEn','faqRu','excerptEn','excerptRu','articleDate','tagsEn','tagsRu','thumbnailUrl','uploadDate','duration','locationLabel'] as const
async function collection() { return (await bookingDb()).collection('cms_drafts') }
export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({error:'Forbidden'},{status:403})
  const rows = await (await collection()).find({}).sort({updatedAt:-1}).limit(500).toArray()
  return NextResponse.json(rows,{headers:{'Cache-Control':'no-store'}})
}
export async function POST(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({error:'Forbidden'},{status:403})
  const b = await req.json()
  if (!kinds.includes(b.kind) || typeof b.titleEn !== 'string' || !b.titleEn.trim() || typeof b.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(b.slug)) return NextResponse.json({error:'Valid English title, type and slug required'},{status:400})
  const values: Record<string,string> = {}
  for (const key of fields) {
    if (b[key] !== undefined && (typeof b[key] !== 'string' || b[key].length > 30000)) return NextResponse.json({error:'Invalid field: '+key},{status:400})
    values[key] = (b[key] || '').trim()
  }
  if (b.kind === 'dive-site') {
    const { reefDepthMin: min, reefDepthMax: max } = values
    const valid = (value: string) => !value || (/^\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value)))
    if (!valid(min) || !valid(max) || (min && max && Number(min) > Number(max))) return NextResponse.json({error:'Reef depths must be non-negative numbers, and the bottom must be at least as deep as the top.'},{status:400})
  }
  if ([values.gallery,values.stayGallery,values.stayCover].join('\n').split('\n').filter(Boolean).some(url => !/^https:\/\/[^\s]+$/.test(url) && !/^\/(?!\/)[^\s]+$/.test(url))) return NextResponse.json({error:'Gallery images must be HTTPS URLs or local image paths'},{status:400})
  const id=b.id
  if(id&&(typeof id!=='string'||!ObjectId.isValid(id)))return NextResponse.json({error:'Invalid ID'},{status:400})
  try{
   const result=await withMediaMutation(async(db,session)=>{
    const unavailable=await db.collection('media_library').find({$or:[{deletionPending:true},{deletedAt:{$exists:true}}]},{projection:{url:1},session}).toArray()
    if(unavailable.some(image=>typeof image.url==='string'&&containsMediaUrl(values,image.url)))return 'unavailable'
    const c=db.collection('cms_drafts')
    const existing=await c.findOne({kind:b.kind,slug:values.slug,...(id?{_id:{$ne:new ObjectId(id)}}:{})},{session})
    if(existing)return 'duplicate'
    const doc={...values,kind:b.kind,status:'draft',updatedAt:new Date()}
    if(id){const r=await c.updateOne({_id:new ObjectId(id)},{$set:doc},{session});if(!r.matchedCount)return 'missing'}
    else await c.insertOne({...doc,createdAt:new Date()},{session})
    return 'ok'
   })
   if(result==='unavailable')return NextResponse.json({error:'An image in this content has been deleted or is being deleted.'},{status:409})
   if(result==='duplicate')return NextResponse.json({error:'Slug already exists for this type'},{status:409})
   if(result==='missing')return NextResponse.json({error:'Draft not found'},{status:404})
   return NextResponse.json({success:true})
  }catch{return NextResponse.json({error:'Unable to save content. Please retry.'},{status:503})}
}
export async function DELETE(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({error:'Forbidden'},{status:403})
  const {id} = await req.json()
  if(typeof id !== 'string' || !ObjectId.isValid(id)) return NextResponse.json({error:'Invalid ID'},{status:400})
  await (await collection()).deleteOne({_id:new ObjectId(id)})
  return NextResponse.json({success:true})
}
