import { ObjectId, type ClientSession, type Db } from 'mongodb'

/** Called within the shared media transaction so publishing and deletion cannot race. */
export async function deleteContentDraft(db: Db, session: ClientSession | undefined, id: string) {
 const sourceId = id.toLowerCase()
 const draft = await db.collection('cms_drafts').findOne({ _id: new ObjectId(sourceId) }, { session })
 if (!draft) return 'missing'
 const publications = db.collection('cms_publications')
 const history = await publications.find({ sourceId }, { session }).toArray()
 if (history.some(row => row.status !== 'unpublished')) return 'published'
 await publications.deleteMany({ sourceId, status: 'unpublished' }, { session })
 await db.collection('cms_drafts').deleteOne({ _id: new ObjectId(sourceId) }, { session })
 return 'deleted'
}
