import BlogListingRu from '@/components/BlogListingRu'
import { allBlogPosts } from '@/lib/publishedContent'
export const dynamic = 'force-dynamic'
export default async function Page() { return <BlogListingRu posts={await allBlogPosts('ru', true)}/> }
