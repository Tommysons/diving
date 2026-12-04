import { reconcileUpload } from '@/lib/mediaUploadRecovery'
import { isAllowedDeletionUrl, mediaDeletionMode } from '@/lib/mediaDeletionPolicy'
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
  const branch=process.env.VERCEL_GIT_COMMIT_REF,db=process.env.MONGODB_DB
  if(process.env.VERCEL_ENV!=='preview'||!((branch==='feature/media-library-management'&&db==='lokawndr_media_test')||(branch==='feature/dive-site-publishing'&&db==='lokawndr_dive_sites_test')))return undefined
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
 try{
  const db=await bookingDb()
  // Only recover entries older than the upload timeout; never remove a blob during reconciliation.
  const journals=await db.collection('media_upload_journal').find({createdAt:{$lt:new Date(Date.now()-60000)}}).sort({lastCheckedAt:1,createdAt:1}).limit(5).toArray()
  await Promise.all(journals.map(async entry=>{
   try{
    const storeId=process.env.MEDIA_LIBRARY_TEST_MODE==='true'?process.env.MEDIA_TEST_STORE_ID:process.env.BLOB_STORE_ID
    if(!blobToken()||!storeId||!/^store_[a-z0-9]+$/i.test(storeId))return
    const expected=`https://${storeId.slice(6).toLowerCase()}.public.blob.vercel-storage.com/${entry.path}`
    if(entry.url!==expected||!/^media\/[0-9a-f-]+\.webp$/.test(entry.path))return
    await reconcileUpload(entry,{
     exists:async item=>{const response=await fetch(item.url,{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(5000)});return response.ok},
     commit:async item=>{await db.collection('media_library').updateOne({_id:item._id},{$setOnInsert:{...item.metadata,url:item.url,bytes:item.bytes,createdAt:item.createdAt}},{upsert:true})},
     clear:async item=>{await db.collection('media_upload_journal').deleteOne({_id:item._id})},
    })
   }catch{ /* Keep the entry for a later retry when storage or database is unavailable. */ }
   finally{try{await db.collection('media_upload_journal').updateOne({_id:entry._id},{$set:{lastCheckedAt:new Date()}})}catch{ /* Retry on a later refresh. */ }}
  }))
  return reply(await db.collection('media_library').find({deletedAt:{$exists:false}}).sort({createdAt:-1}).limit(500).toArray())
 }catch{return reply({error:'Unable to load media'},503)}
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
 const storeId=process.env.MEDIA_LIBRARY_TEST_MODE==='true'?process.env.MEDIA_TEST_STORE_ID:process.env.BLOB_STORE_ID
 if(!storeId||!/^store_[a-z0-9]+$/i.test(storeId))return reply({error:'Blob store is not configured for upload recovery'},503)
 const expectedUrl=`https://${storeId.slice(6).toLowerCase()}.public.blob.vercel-storage.com/${path}`
 const uploadId=new ObjectId()
 const createdAt=new Date()
 await db.collection('media_upload_journal').insertOne({_id:uploadId,path,url:expectedUrl,metadata:fields,bytes:file.size,createdAt})
 const res=await fetch('https://blob.vercel-storage.com/'+path,{method:'PUT',headers:{authorization:'Bearer '+token,'x-api-version':'7','x-content-type':'image/webp','x-add-random-suffix':'0','x-vercel-blob-access':'public'},body:new Uint8Array(bytes),redirect:'error',signal:AbortSignal.timeout(20000)})
 if(!res.ok)return reply({error:'Blob upload failed (HTTP '+res.status+'). Refresh the library before retrying.'},502)
 const blob=await res.json()
 const url=new URL(blob.url)
 if(url.href!==expectedUrl)return reply({error:'Unexpected storage URL; refresh the library before retrying.'},502)
 const row={...fields,url:url.href,bytes:file.size,createdAt}
 await db.collection('media_library').updateOne({_id:uploadId},{$setOnInsert:row},{upsert:true})
 try{await db.collection('media_upload_journal').deleteOne({_id:uploadId})}catch{ /* Reconciliation will clear it later. */ }
 return reply({...row,_id:uploadId},201)
 }catch{return reply({error:'Media upload could not be confirmed. Refresh the library in a minute before retrying; completed uploads will be recovered.'},502)}
}

export async function DELETE(req:NextRequest){
 if(!await requireAdmin()||req.headers.get('origin')!==req.nextUrl.origin)return reply({error:'Forbidden'},403)
 // Fail closed unless production explicitly enables deletion or this is the isolated test preview.
 const deletionMode=mediaDeletionMode(process.env)
 if(!deletionMode)return reply({error:'Permanent deletion is not enabled in this environment.'},403)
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
   if(!isAllowedDeletionUrl(url,deletionMode,process.env))return {error:'Unsupported image URL',status:400}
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
