'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Clock, Tag, Search, X } from 'lucide-react';

interface BlogTag {
  id: string;
  slug: string;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  postCount: number;
}

interface BlogPost {
  id: string;
  slug: string;
  publishedAt: string | null;
  featuredImage: string | null;
  imageAlt?: string | null;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  excerpt_en: string;
  excerpt_pt: string;
  excerpt_fr: string;
  excerpt_it: string;
  content_en: string;
  content_pt: string;
  content_fr: string;
  content_it: string;
  tags: { id: string; slug: string; name_en: string; name_pt: string; name_fr: string; name_it: string }[];
}

interface Translations {
  readMore: string;
  minRead: string;
  searchPlaceholder: string;
  allTopics: string;
  noPosts: string;
  noResults: string;
  showing: string;
  of: string;
  articles: string;
}

interface Props {
  posts: BlogPost[];
  tags: BlogTag[];
  locale: string;
  translations: Translations;
}

function getReadingTime(content: string): number {
  const text = content.replace(/<[^>]*>/g, '');
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

export default function BlogFilters({ posts, tags, locale, translations: t }: Props) {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  // Read ?tag= from URL on mount and when URL changes
  useEffect(() => {
    const tagParam = searchParams.get('tag');
    if (tagParam && tags.some((tag) => tag.slug === tagParam)) {
      setActiveTag(tagParam);
    }
  }, [searchParams, tags]);

  const getField = (item: any, field: string) => {
    return item[`${field}_${locale}`] || item[`${field}_en`] || '';
  };

  // Client-side filtering
  const filteredPosts = useMemo(() => {
    let result = posts;

    // Tag filter
    if (activeTag) {
      result = result.filter((post) =>
        post.tags?.some((tag) => tag.slug === activeTag)
      );
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((post) => {
        const title = getField(post, 'title').toLowerCase();
        const excerpt = getField(post, 'excerpt').toLowerCase();
        return title.includes(q) || excerpt.includes(q);
      });
    }

    return result;
  }, [posts, activeTag, search, locale]);

  const clearFilters = () => {
    setSearch('');
    setActiveTag(null);
  };

  const hasFilters = search.trim() !== '' || activeTag !== null;

  return (
    <>
      {/* Sticky Filter Bar */}
      <div className="sticky top-[64px] z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-2.5">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-9 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F9AF17]/50 focus:border-[#F9AF17] outline-none transition-all bg-gray-50 focus:bg-white"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Tag Pills */}
            {tags.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
                <button
                  onClick={() => setActiveTag(null)}
                  className={`flex-shrink-0 px-2.5 py-1 text-xs font-medium rounded-full transition-all ${
                    activeTag === null
                      ? 'bg-[#F9AF17] text-[#013036]'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {t.allTopics}
                </button>
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => setActiveTag(activeTag === tag.slug ? null : tag.slug)}
                    className={`flex-shrink-0 px-2.5 py-1 text-xs font-medium rounded-full transition-all ${
                      activeTag === tag.slug
                        ? 'bg-[#F9AF17] text-[#013036]'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {getField(tag, 'name')}
                    <span className="ml-1 opacity-60">({tag.postCount})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active filter indicator */}
          {hasFilters && (
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                {t.showing} {filteredPosts.length} {t.of} {posts.length} {t.articles}
              </p>
              <button
                onClick={clearFilters}
                className="text-xs text-[#F9AF17] hover:text-[#013036] font-medium transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Posts Grid */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          {posts.length === 0 ? (
            /* No posts at all */
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#CCE3C3]/30 flex items-center justify-center">
                <span className="text-4xl">📝</span>
              </div>
              <p className="text-gray-500 text-lg">{t.noPosts}</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            /* No matching results */
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#CCE3C3]/30 flex items-center justify-center">
                <Search className="w-8 h-8 text-[#013036]/40" />
              </div>
              <p className="text-gray-500 text-base mb-4">{t.noResults}</p>
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-[#013036] text-white text-sm rounded-lg hover:bg-[#013036]/90 transition-colors"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredPosts.map((post) => {
                const title = getField(post, 'title');
                const excerpt = getField(post, 'excerpt');
                const readTime = getReadingTime(getField(post, 'content'));
                const imageAlt = post.imageAlt || title;

                return (
                  <article
                    key={post.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                  >
                    {/* Tags above image */}
                    {post.tags?.length > 0 && (
                      <div className="px-4 pt-4 flex flex-wrap gap-2">
                        {post.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#CCE3C3]/40 text-[#013036] text-xs font-medium rounded-full"
                          >
                            <Tag className="w-3 h-3" />
                            {getField(tag, 'name')}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Image */}
                    <Link href={`/${locale}/blog/${post.slug}`} className="block">
                      <div className="aspect-[16/10] bg-gray-100 relative overflow-hidden mx-4 mt-3 rounded-xl">
                        {post.featuredImage ? (
                          <img
                            src={post.featuredImage}
                            alt={imageAlt}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#CCE3C3] to-[#013036]/20">
                            <span className="text-5xl">🥗</span>
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="p-5 md:p-6 pt-4">
                      {/* Title */}
                      <Link href={`/${locale}/blog/${post.slug}`}>
                        <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-[#013036] transition-colors line-clamp-2">
                          {title}
                        </h2>
                      </Link>

                      {/* Excerpt */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{excerpt}</p>

                      {/* Meta */}
                      <div className="flex items-center justify-between pt-3 md:pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm text-gray-500">
                          {post.publishedAt && (
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 md:w-4 md:h-4" />
                              <time dateTime={post.publishedAt}>
                                {new Date(post.publishedAt).toLocaleDateString(locale, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </time>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 md:w-4 md:h-4" />
                            <span>
                              {readTime} {t.minRead}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Read More */}
                      <Link
                        href={`/${locale}/blog/${post.slug}`}
                        className="inline-flex items-center gap-2 mt-3 md:mt-4 text-sm font-semibold text-[#013036] hover:text-[#F9AF17] transition-colors"
                      >
                        {t.readMore}
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
