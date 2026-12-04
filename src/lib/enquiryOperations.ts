import { ObjectId, type Collection, type Document } from 'mongodb'
import type { EnquiryStatus } from './enquiryActions.ts'

export async function setEnquiryStatus(collection: Collection<Document>, ids: string[], status: EnquiryStatus) {
  return collection.updateMany({ _id: { $in: ids.map(id => new ObjectId(id)) } }, { $set: { status, updatedAt: new Date() } })
}
export async function deleteEnquiries(collection: Collection<Document>, ids: string[]) {
  return collection.deleteMany({ _id: { $in: ids.map(id => new ObjectId(id)) } })
}
