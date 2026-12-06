import BlogArticleRu from '@/components/BlogArticleRu'
import { blogPostsRU } from '@/lib/data/blogPostsRU'
import { allBlogPosts } from '@/lib/publishedContent'
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <BlogArticleRu slug={slug} posts={await allBlogPosts('ru', blogPostsRU.some(post => post.slug === slug))}/>
}
