import { withMediaMutation } from '@/lib/mediaMutation'
import { del } from '@vercel/blob'
import { containsMediaUrl } from '@/lib/mediaReferences'
import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { bookingDb, requireAdmin } from '@/lib/adminBookings'
import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import { validGalleryPage } from '@/lib/mediaGallery'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})
// A test preview must fail closed if either isolated service is misconfigured.
function blobToken(){
 if(process.env.MEDIA_LIBRARY_TEST_MODE==='true'){
  if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='feature/media-library-management'||process.env.MONGODB_DB!=='lokawndr_media_test')return undefined
  return process.env.MEDIA_TEST_READ_WRITE_TOKEN
 }
 return process.env.BLOB_READ_WRITE_TOKEN
}
export async function PATCH(req:NextRequest){
 if(!await requireAdmin()||req.headers.get('origin')!==req.nextUrl.origin)return reply({error:'Forbidden'},403)
 try{
  const body=await req.json()
  if(typeof body.id!=='string'||!/^[a-f0-9]{24}$/.test(body.id))return reply({error:'Invalid image'},400)
  const keys=['name','country','destination','activity','altEn','altRu','location','locationSlug','locationType'] as const
  if(keys.some(k=>typeof body[k]!=='string'||body[k].length>300))return reply({error:'Invalid image details'},400)
  const fields=Object.fromEntries(keys.map(k=>[k,body[k].trim()]))
  if(!fields.name||!fields.altEn||!fields.altRu)return reply({error:'Name and both alternative texts are required'},400)
  const db=await bookingDb()
  const result=await db.collection('media_library').findOneAndUpdate({_id:new ObjectId(body.id),deletionPending:{$ne:true},deletedAt:{$exists:false}},{$set:{...fields,updatedAt:new Date()}},{returnDocument:'after'})
  if(!result)return reply({error:'Image not found'},404)
  const galleries=await db.collection('media_galleries').find({ids:body.id},{projection:{page:1}}).toArray()
  for(const gallery of galleries){if(validGalleryPage(gallery.page)){revalidatePath(gallery.page);revalidatePath('/ru'+gallery.page)}}
  for(const path of ['/atlas','/ru/atlas','/destinations/thailand','/ru/destinations/thailand','/destinations/maldives','/ru/destinations/maldives'])revalidatePath(path)
  return reply(result)
 }catch{return reply({error:'Unable to update image details'},503)}
}
export async function GET(){
 if(!await requireAdmin())return reply({error:'Forbidden'},403)
 try{return reply(await (await bookingDb()).collection('media_library').find({deletedAt:{$exists:false}}).sort({createdAt:-1}).limit(500).toArray())}catch{return reply({error:'Unable to load media'},503)}
}
export async function POST(req:NextRequest){
 if(!await requireAdmin())return reply({error:'Forbidden'},403)
 if(req.headers.get('origin')!==req.nextUrl.origin)return reply({error:'Invalid origin'},403)
 const token=blobToken()
 if(!token)return reply({error:'Blob storage is not configured'},503)
 try{
 const form=await req.formData()
 const file=form.get('image')
 if(!(file instanceof File)||file.type!=='image/webp'||file.size>2*1024*1024||file.size<16)return reply({error:'WebP image up to 2 MB required'},400)
 const bytes=Buffer.from(await file.arrayBuffer())
 if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')return reply({error:'Invalid WebP image'},400)
 const fields=Object.fromEntries(['name','country','destination','activity','altEn','altRu','location','locationSlug','locationType'].map(k=>[k,String(form.get(k)||'').trim().slice(0,300)]))
 if(!fields.name||!fields.altEn||!fields.altRu)return reply({error:'Name and both alternative texts are required'},400)
 const db=await bookingDb()
 const path='media/'+randomUUID()+'.webp'
 const res=await fetch('https://blob.vercel-storage.com/'+path,{method:'PUT',headers:{authorization:'Bearer '+token,'x-api-version':'7','x-content-type':'image/webp','x-add-random-suffix':'0','x-vercel-blob-access':'public'},body:new Uint8Array(bytes),redirect:'error',signal:AbortSignal.timeout(20000)})
 if(!res.ok)return reply({error:'Blob upload failed (HTTP '+res.status+'). Check public store configuration.'},502)
 const blob=await res.json()
 const url=new URL(blob.url)
 if(url.protocol!=='https:'||!url.hostname.endsWith('.public.blob.vercel-storage.com'))return reply({error:'Unexpected storage URL'},502)
 const row={...fields,url:url.href,bytes:file.size,createdAt:new Date()}
 const result=await db.collection('media_library').insertOne(row)
 return reply({...row,_id:result.insertedId},201)
 }catch{return reply({error:'Media upload failed. Check storage and database configuration.'},502)}
}

export async function DELETE(req:NextRequest){
 if(!await requireAdmin()||req.headers.get('origin')!==req.nextUrl.origin)return reply({error:'Forbidden'},403)
 // Preview may share its database and Blob store with production.
 if(process.env.VERCEL_ENV!=='production'||process.env.MEDIA_DELETION_ENABLED!=='true')return reply({error:'Permanent deletion is not enabled in this environment.'},403)
 const token=blobToken()
 if(!token)return reply({error:'Blob storage is not configured'},503)
 try{
  const {id,confirm}=await req.json()
  if(typeof id!=='string'||!/^[a-f0-9]{24}$/.test(id)||confirm!=='DELETE')return reply({error:'Invalid request'},400)
  const reservation=await withMediaMutation(async(db,session)=>{
   const media=db.collection('media_library')
   const image=await media.findOne({_id:new ObjectId(id)},{session})
   if(!image||image.deletedAt)return {error:'Image not found',status:404}
   const url=new URL(String(image.url))
   if(url.protocol!=='https:'||!url.hostname.endsWith('.public.blob.vercel-storage.com')||!/^\/media\/[0-9a-f-]+\.webp$/.test(url.pathname)||url.search||url.hash)return {error:'Unsupported image URL',status:400}
   const references:string[]=[]
   const galleries=await db.collection('media_galleries').find({$or:[{ids:id},{'photos.url':url.href},{'cover.url':url.href}]},{session}).toArray()
   for(const gallery of galleries)references.push('Gallery: '+String(gallery.page||'unknown'))
   for(const collection of ['cms_drafts','published_videos']){
    const cursor=db.collection(collection).find({},{session})
    for await(const row of cursor){if(containsMediaUrl(row,url.href))references.push((collection==='cms_drafts'?'Saved content: ':'Published video: ')+String(row.titleEn||row.slug||row._id))}
   }
   if(references.length)return {error:'This image is still in use.',status:409,references}
   await media.updateOne({_id:image._id},{$set:{deletionPending:true}},{session})
   return {url:url.href}
  })
  if('error' in reservation)return reply({error:reservation.error,references:reservation.references},reservation.status)
  try{await del(reservation.url,{token})}catch{return reply({error:'Storage deletion could not be confirmed. Retry this deletion; the image record has been kept.'},502)}
  const db=await bookingDb()
  const result=await db.collection('media_library').updateOne({_id:new ObjectId(id),deletionPending:true},{$set:{deletedAt:new Date()},$unset:{deletionPending:''}})
  if(!result.matchedCount)return reply({error:'Image storage was deleted, but the library record could not be updated. Please retry.'},502)
  return reply({success:true})
 }catch{return reply({error:'Deletion failed. No success was confirmed; refresh and retry.'},503)}
}
