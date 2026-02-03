import { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, Clock, Tag } from 'lucide-react';

const translations = {
  en: {
    title: 'Our Blog',
    subtitle: 'Discover healthy recipes, nutrition tips, and stories about sustainable eating.',
    noPosts: 'No posts yet. Check back soon!',
    readMore: 'Read article',
    minRead: 'min read',
  },
  pt: {
    title: 'Nosso Blog',
    subtitle: 'Descubra receitas saudáveis, dicas de nutrição e histórias sobre alimentação sustentável.',
    noPosts: 'Ainda não há publicações. Volte em breve!',
    readMore: 'Ler artigo',
    minRead: 'min de leitura',
  },
  fr: {
    title: 'Notre Blog',
    subtitle: "Découvrez des recettes saines, des conseils nutritionnels et des histoires sur l'alimentation durable.",
    noPosts: 'Pas encore de publications. Revenez bientôt!',
    readMore: "Lire l'article",
    minRead: 'min de lecture',
  },
  it: {
    title: 'Il Nostro Blog',
    subtitle: "Scopri ricette salutari, consigli nutrizionali e storie sull'alimentazione sostenibile.",
    noPosts: 'Nessun post ancora. Torna presto!',
    readMore: "Leggi l'articolo",
    minRead: 'min di lettura',
  },
};

export const metadata: Metadata = {
  title: 'Blog | The Happy Salad',
  description: 'Read our latest articles about healthy eating, nutrition tips, and sustainable food.',
};

interface BlogTag {
  id: string;
  slug: string;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
}

interface BlogPost {
  id: string;
  slug: string;
  publishedAt: string | null;
  featuredImage: string | null;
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
  tags: BlogTag[];
}

function getReadingTime(content: string): number {
  const text = content.replace(/<[^>]*>/g, '');
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

async function getPosts(): Promise<BlogPost[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/blog/posts`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    return [];
  }
}

export default async function BlogPage({ params }: { params: { locale: string } }) {
  const posts = await getPosts();
  const locale = (params.locale || 'en') as keyof typeof translations;
  const t = translations[locale] || translations.en;

  const getField = (item: any, field: string) => {
    return item[`${field}_${locale}`] || item[`${field}_en`] || '';
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      {/* Hero */}
      <section className="bg-[#013036] text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">{t.title}</h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">{t.subtitle}</p>
        </div>
      </section>

      {/* Posts */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {posts.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#CCE3C3]/30 flex items-center justify-center">
                <span className="text-4xl">📝</span>
              </div>
              <p className="text-gray-500 text-lg">{t.noPosts}</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => {
                const title = getField(post, 'title');
                const excerpt = getField(post, 'excerpt');
                const readTime = getReadingTime(getField(post, 'content'));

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
                            alt={title}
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

                    <div className="p-6 pt-4">
                      {/* Title */}
                      <Link href={`/${locale}/blog/${post.slug}`}>
                        <h2 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#013036] transition-colors line-clamp-2">
                          {title}
                        </h2>
                      </Link>

                      {/* Excerpt */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{excerpt}</p>

                      {/* Meta */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {post.publishedAt && (
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {new Date(post.publishedAt).toLocaleDateString(locale, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4" />
                            <span>{readTime} {t.minRead}</span>
                          </div>
                        </div>
                      </div>

                      {/* Read More */}
                      <Link
                        href={`/${locale}/blog/${post.slug}`}
                        className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-[#013036] hover:text-[#F9AF17] transition-colors"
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
    </main>
  );
}
