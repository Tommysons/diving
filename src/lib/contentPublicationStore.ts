import 'server-only'
import { withMediaMutation } from '@/lib/mediaMutation'
import { savePublication, unpublishPublication } from '@/lib/publicationOperations'
import type { PublishKind } from '@/lib/contentPublishing'

export async function savePublicationSnapshot(draftId: string, kind: PublishKind) {
 return withMediaMutation((db, session) => savePublication(db, session, draftId, kind))
}
export async function unpublishSnapshot(draftId: string, kind: PublishKind) {
 return withMediaMutation((db, session) => unpublishPublication(db, session, draftId, kind))
}
