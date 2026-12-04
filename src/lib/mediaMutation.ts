import 'server-only'
import clientPromise from '@/lib/mongodb'
import type { ClientSession, Db } from 'mongodb'
import { isSafeDiveSitePreview } from '@/lib/diveSiteDraft'

/** Serialize operations which create media references with deletion reservations. */
export async function withMediaMutation<T>(operation:(db:Db,session:ClientSession)=>Promise<T>):Promise<T>{
 if(!isSafeDiveSitePreview(process.env))throw Error('Isolated dive-site preview storage is not configured')
 const client=await clientPromise
 const db=client.db(process.env.MONGODB_DB||'scuba_booking')
 const session=client.startSession()
 try{
  const result=await session.withTransaction(async()=>{
   await db.collection<{_id:string;version:number}>('media_mutation_guard').updateOne({_id:'media'},{$inc:{version:1}},{upsert:true,session})
   return operation(db,session)
  })
  if(result===undefined)throw Error('Media transaction did not complete')
  return result
 }finally{await session.endSession()}
}
