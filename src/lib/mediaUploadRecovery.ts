/** Reconcile a journal entry without deleting a blob or overwriting an existing record. */
export async function reconcileUpload<T>(entry:T, operations:{exists:(entry:T)=>Promise<boolean>;commit:(entry:T)=>Promise<void>;clear:(entry:T)=>Promise<void>}):Promise<'recovered'|'pending'> {
 if(!await operations.exists(entry))return 'pending'
 await operations.commit(entry)
 await operations.clear(entry)
 return 'recovered'
}
