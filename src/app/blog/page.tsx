import BlogListingEn from '@/components/BlogListingEn'
import { allBlogPosts } from '@/lib/publishedContent'
export const dynamic = 'force-dynamic'
export default async function Page() { return <BlogListingEn posts={await allBlogPosts('en', true)}/> }
