import 'server-only'
import { withMediaMutation } from '@/lib/mediaMutation'
import { savePublication, unpublishPublication } from '@/lib/publicationOperations'
import type { PublishKind } from '@/lib/contentPublishing'
type PublishingKind = PublishKind | 'dive-trip'

export async function savePublicationSnapshot(draftId: string, kind: PublishingKind) {
 return withMediaMutation((db, session) => savePublication(db, session, draftId, kind))
}
export async function unpublishSnapshot(draftId: string, kind: PublishingKind) {
 return withMediaMutation((db, session) => unpublishPublication(db, session, draftId, kind))
}
