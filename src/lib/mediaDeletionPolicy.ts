type MediaEnvironment = Record<string, string | undefined>

/** Only the designated isolated preview may use its own store for deletion tests. */
export function mediaDeletionMode(env: MediaEnvironment): 'test' | 'production' | null {
 if(env.MEDIA_DELETION_ENABLED!=='true')return null
 if(env.VERCEL_ENV==='production' && env.MEDIA_LIBRARY_TEST_MODE!=='true')return 'production'
 if(env.VERCEL_ENV==='preview' && env.MEDIA_LIBRARY_TEST_MODE==='true' && env.VERCEL_GIT_COMMIT_REF==='feature/media-library-management' && env.MONGODB_DB==='lokawndr_media_test' && env.MEDIA_TEST_STORE_ID==='store_iy0XV4SqO3vaQEju' && !!env.MEDIA_TEST_READ_WRITE_TOKEN)return 'test'
 return null
}

export function isAllowedDeletionUrl(url: URL, mode: 'test' | 'production', env: MediaEnvironment): boolean {
 if(url.protocol!=='https:' || !url.hostname.endsWith('.public.blob.vercel-storage.com') || !/^\/media\/[0-9a-f-]+\.webp$/.test(url.pathname) || url.search || url.hash)return false
 if(mode==='test')return url.hostname===`${env.MEDIA_TEST_STORE_ID?.slice(6).toLowerCase()}.public.blob.vercel-storage.com`
 return true
}
