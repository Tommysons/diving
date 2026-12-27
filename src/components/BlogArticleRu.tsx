'use client'

import { notFound, useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion, Variants } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { BlogPost, BlogContentBlock } from '@/lib/data/blogPosts'

import BlogInlineText from '@/components/BlogInlineText'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

interface BlogPostPageProps { slug: string; posts: BlogPost[] }

// Motion variants
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 25 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.42, 0, 0.58, 1] },
  },
}

// Render content blocks
const RenderBlock = ({ block }: { block: BlogContentBlock }) => {
  switch (block.type) {
    case 'heading':
      return block.level === 3 ? (
        <h3 className='text-2xl font-semibold text-slate-100 mb-3'>
          <BlogInlineText text={block.value || ''} />
        </h3>
      ) : (
        <h2 className='text-3xl sm:text-4xl font-bold text-white mb-4'>
          <BlogInlineText text={block.value || ''} />
        </h2>
      )

    case 'paragraph':
      return (
        <p className='text-slate-100 text-lg leading-relaxed'>
          <BlogInlineText text={block.value || ''} />
        </p>
      )

    case 'quote':
      return (
        <blockquote className='pl-6 border-l-4 border-cyan-300 italic text-cyan-50 bg-cyan-300/10 p-4 rounded-md shadow-inner my-4'>
          <BlogInlineText text={block.value || ''} />
        </blockquote>
      )

    case 'list':
      if (!block.items || block.items.length === 0) return null
      return (
        <ul className='list-disc pl-6 space-y-2 text-slate-100'>
          {block.items.map((item, idx) => (
            <li key={idx}><BlogInlineText text={item} /></li>
          ))}
        </ul>
      )

    case 'image':
      if (!block.image) return null
      return (
        <div className='rounded-md overflow-hidden shadow-md'>
          <Image
            src={block.image}
            unoptimized={block.image.startsWith('https://')}
            alt={block.caption || 'Изображение статьи'}
            width={800}
            height={500}
            className='w-full h-auto object-cover transition-transform duration-300 hover:scale-105'
          />
          {block.caption && (
            <p className='text-sm text-slate-400 mt-2 italic'><BlogInlineText text={block.caption} /></p>
          )}
        </div>
      )

    default:
      return null
  }
}

export default function BlogPostPageRU({ slug, posts }: BlogPostPageProps) {
  const router = useRouter()

  const post: BlogPost | undefined = posts.find((p) => p.slug === slug)
  if (!post) notFound()

  const currentIndex = posts.findIndex((p) => p.slug === slug)

  const goToPrev = () => {
    const prevIndex =
      (currentIndex - 1 + posts.length) % posts.length
    router.push(`/ru/blog/${posts[prevIndex].slug}`)
  }

  const goToNext = () => {
    const nextIndex = (currentIndex + 1) % posts.length
    router.push(`/ru/blog/${posts[nextIndex].slug}`)
  }

  return (
    <>
      <Header />

      <main className='bg-[#06283a] min-h-screen w-full px-4 sm:px-6 py-12 md:py-16 text-white'>
        <motion.div
          variants={container}
          initial='hidden'
          animate='show'
          className='max-w-4xl mx-auto space-y-7 sm:space-y-10'
        >
          {/* Title + Navigation */}
          <motion.div
            variants={item}
            className='bg-[#0b354a] border border-white/15 p-5 sm:p-8 rounded-3xl shadow-xl text-center'
          >
            <div className='flex items-center justify-center gap-2 sm:gap-6'>
              <NavButton onClick={goToPrev} ariaLabel='Previous post'>
                <ChevronLeft className='w-6 h-6' />
              </NavButton>

              <h1 className='min-w-0 flex-1 text-2xl sm:text-4xl md:text-5xl font-extrabold text-white mb-2 leading-tight break-words'>
                {post.title}
              </h1>

              <NavButton onClick={goToNext} ariaLabel='Next post'>
                <ChevronRight className='w-6 h-6' />
              </NavButton>
            </div>

            <p className='text-slate-300 text-sm sm:text-base mt-3'>
              {new Date(post.date).toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </motion.div>

          {/* Featured Image */}
          {post.image && (
            <motion.div
              variants={item}
              className='rounded-3xl overflow-hidden border border-white/15 shadow-2xl'
            >
              <Image
                src={post.image}
                unoptimized={post.image.startsWith('https://')}
                alt={post.title}
                width={900}
                height={500}
                className='w-full h-auto object-cover transition-transform duration-300 hover:scale-105'
              />
            </motion.div>
          )}

          {/* Content */}
          <motion.div className='space-y-8'>
            {post.content.map((block, idx) => (
              <motion.div
                key={idx}
                variants={item}
                className='bg-[#0b354a] border border-white/10 p-5 sm:p-7 rounded-2xl shadow-md transition'
              >
                <RenderBlock block={block} />
              </motion.div>
            ))}
          </motion.div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <motion.div variants={item} className='mt-10 flex flex-wrap gap-3'>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className='bg-cyan-300/15 text-cyan-100 px-4 py-1 rounded-full text-sm font-medium hover:bg-cyan-300/25 transition'
                >
                  #{tag}
                </span>
              ))}
            </motion.div>
          )}
        </motion.div>
      </main>

      <Footer />
    </>
  )
}

function NavButton({
  onClick,
  ariaLabel,
  children,
}: {
  onClick: () => void
  ariaLabel: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className='shrink-0 bg-[#075a74] hover:bg-[#087b96] text-white w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-md transition'
    >
      {children}
    </button>
  )
}

