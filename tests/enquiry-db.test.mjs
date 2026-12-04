import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { MongoClient, ObjectId } from 'mongodb'
import { deleteEnquiries, setEnquiryStatus } from '../src/lib/enquiryOperations.ts'

test('enquiries can be marked pending or answered and deleted singly or in bulk', async () => {
  assert.equal(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27017', 'Only the local CI database may be used')
  assert.equal(process.env.MONGODB_DB, 'lokawndr_ci_test', 'Only the isolated CI database may be used')
  const client = new MongoClient(process.env.MONGODB_URI)
  await client.connect()
  const collection = client.db(process.env.MONGODB_DB).collection('diving_enquiries')
  const ids = [new ObjectId(), new ObjectId(), new ObjectId()]
  try {
    await collection.insertMany(ids.map(_id => ({ _id, status: 'pending', test: true })))
    assert.equal((await setEnquiryStatus(collection, [ids[0].toHexString(), ids[1].toHexString()], 'answered')).matchedCount, 2)
    assert.equal((await collection.findOne({ _id: ids[0] })).status, 'answered')
    assert.equal((await setEnquiryStatus(collection, [ids[0].toHexString()], 'pending')).matchedCount, 1)
    assert.equal((await collection.findOne({ _id: ids[0] })).status, 'pending')
    assert.equal((await deleteEnquiries(collection, [ids[0].toHexString()])).deletedCount, 1)
    assert.ok(await collection.findOne({ _id: ids[1] }))
    assert.equal((await deleteEnquiries(collection, ids.slice(1).map(id => id.toHexString()))).deletedCount, 2)
    assert.equal(await collection.countDocuments({ _id: { $in: ids } }), 0)
  } finally {
    await collection.deleteMany({ _id: { $in: ids }, test: true })
    await client.close()
  }
})
