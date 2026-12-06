import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { blogPosts } from '@/lib/data/blogPosts'
import { allBlogPosts } from '@/lib/publishedContent'

type Props = { children: ReactNode; params: Promise<{ slug: string }> }

export function generateStaticParams() { return blogPosts.map(post=>({slug:post.slug})) }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = (await allBlogPosts('en', blogPosts.some(post => post.slug === slug))).find((item) => item.slug === slug)
  if (!post) notFound()
  const path = `/blog/${post.slug}`
  const canonical = `${path}`
  return {
    title: post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical, languages: { en: path, ru: `/ru${path}` } },
    openGraph: { type: 'article', title: post.title, description: post.seoDescription || post.excerpt, url: canonical, publishedTime: post.date, images: [{ url: post.image, alt: post.title }] },
    twitter: { card: 'summary_large_image', title: post.title, description: post.seoDescription || post.excerpt, images: [post.image] },
  }
}

export default async function BlogPostLayout({ children, params }: Props) {
  const { slug } = await params
  const post = (await allBlogPosts('en', blogPosts.some(post => post.slug === slug))).find((item) => item.slug === slug)
  if (!post) notFound()
  const url = `https://lokawndr.com/blog/${post.slug}`
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.date,
    inLanguage: 'en',
    image: post.image.startsWith('/') ? `https://lokawndr.com${post.image}` : post.image,
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'LokaWndr' },
    publisher: { '@type': 'Organization', name: 'LokaWndr', url: 'https://lokawndr.com' },
  }
  return <>
    <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    {children}
  </>
}
