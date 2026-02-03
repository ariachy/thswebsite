'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock, ArrowRight } from 'lucide-react';

interface BlogTag {
  id: string;
  slug: string;
  name: string;
}

interface BlogCardProps {
  slug: string;
  title: string;
  excerpt: string;
  featuredImage?: string;
  author: string;
  publishedAt: string;
  readingTime: number;
  tags: BlogTag[];
  index?: number;
}

export default function BlogCard({
  slug,
  title,
  excerpt,
  featuredImage,
  author,
  publishedAt,
  readingTime,
  tags,
  index = 0,
}: BlogCardProps) {
  const formattedDate = new Date(publishedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-2xl overflow-hidden shadow-brand hover:shadow-lg transition-shadow duration-300 group"
    >
      <Link href={`/blog/${slug}`}>
        {/* Image */}
        <div className="relative aspect-[16/10] overflow-hidden">
          {featuredImage ? (
            <Image
              src={featuredImage}
              alt={title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-brand-secondary flex items-center justify-center">
              <span className="text-6xl">📝</span>
            </div>
          )}
          
          {/* Tags overlay */}
          {tags.length > 0 && (
            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              {tags.slice(0, 2).map(tag => (
                <span
                  key={tag.id}
                  className="badge badge-accent text-xs"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 md:p-6">
          {/* Meta */}
          <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
            <span>{formattedDate}</span>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{readingTime} min read</span>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-lg md:text-xl font-bold text-brand-primary mb-3 group-hover:text-brand-accent transition-colors line-clamp-2">
            {title}
          </h2>

          {/* Excerpt */}
          <p className="text-gray-600 text-sm md:text-base line-clamp-3 mb-4">
            {excerpt}
          </p>

          {/* Author and Read More */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              By {author}
            </span>
            <span className="inline-flex items-center gap-1 text-brand-accent font-semibold text-sm group-hover:gap-2 transition-all">
              Read more
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
