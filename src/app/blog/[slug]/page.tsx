import BlogArticleEn from '@/components/BlogArticleEn'
import { blogPosts } from '@/lib/data/blogPosts'
import { allBlogPosts } from '@/lib/publishedContent'
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <BlogArticleEn slug={slug} posts={await allBlogPosts('en', blogPosts.some(post => post.slug === slug))}/>
}
