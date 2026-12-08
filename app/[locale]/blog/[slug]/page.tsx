import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, Clock, Tag, ArrowLeft, ArrowRight } from 'lucide-react';

const translations = {
  en: {
    backToBlog: 'Back to Blog',
    minRead: 'min read',
    relatedPosts: 'Related Articles',
    readMore: 'Read article',
    previewBanner: '⚠️ Preview Mode - This post is not published yet',
    home: 'Home',
    blog: 'Blog',
  },
  pt: {
    backToBlog: 'Voltar ao Blog',
    minRead: 'min de leitura',
    relatedPosts: 'Artigos Relacionados',
    readMore: 'Ler artigo',
    previewBanner: '⚠️ Modo de Pré-visualização - Este post ainda não foi publicado',
    home: 'Início',
    blog: 'Blog',
  },
  fr: {
    backToBlog: 'Retour au Blog',
    minRead: 'min de lecture',
    relatedPosts: 'Articles Connexes',
    readMore: "Lire l'article",
    previewBanner: "⚠️ Mode Aperçu - Cet article n'est pas encore publié",
    home: 'Accueil',
    blog: 'Blog',
  },
  it: {
    backToBlog: 'Torna al Blog',
    minRead: 'min di lettura',
    relatedPosts: 'Articoli Correlati',
    readMore: "Leggi l'articolo",
    previewBanner: '⚠️ Modalità Anteprima - Questo post non è ancora pubblicato',
    home: 'Home',
    blog: 'Blog',
  },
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
  published: boolean;
  publishedAt: string | null;
  updatedAt?: string | null;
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
  author_en?: string;
  author_pt?: string;
  author_fr?: string;
  author_it?: string;
  metaTitle_en?: string;
  metaTitle_pt?: string;
  metaTitle_fr?: string;
  metaTitle_it?: string;
  metaDescription_en?: string;
  metaDescription_pt?: string;
  metaDescription_fr?: string;
  metaDescription_it?: string;
  tags: BlogTag[];
}

function getReadingTime(content: string): number {
  const text = content.replace(/<[^>]*>/g, '');
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

function getFullImageUrl(image: string | null): string | null {
  if (!image) return null;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';
  return image.startsWith('http') ? image : `${baseUrl}${image}`;
}

async function getPostData(slug: string, preview: boolean) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const url = preview
      ? `${baseUrl}/api/blog/posts/${slug}?preview=true`
      : `${baseUrl}/api/blog/posts/${slug}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    return null;
  }
}

// ============================================
// SEO Metadata — canonical, hreflang, OG, Twitter
// ============================================
export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { locale: string; slug: string };
  searchParams: { preview?: string };
}): Promise<Metadata> {
  const data = await getPostData(params.slug, searchParams.preview === 'true');
  if (!data?.post) return { title: 'Post Not Found' };

  const post = data.post;
  const locale = params.locale || 'en';
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';
  const getField = (field: string) => post[`${field}_${locale}`] || post[`${field}_en`] || '';

  const title = getField('metaTitle') || getField('title');
  const description = getField('metaDescription') || getField('excerpt');
  const fullImage = getFullImageUrl(post.featuredImage);
  const imageAlt = post.imageAlt || getField('title');

  return {
    // absolute: the layout would otherwise add the brand a second time
    title: { absolute: `${title} | The Happy Salad Blog` },
    description,
    alternates: {
      canonical: `${baseUrl}/${locale}/blog/${post.slug}`,
      languages: {
        en: `${baseUrl}/en/blog/${post.slug}`,
        pt: `${baseUrl}/pt/blog/${post.slug}`,
        fr: `${baseUrl}/fr/blog/${post.slug}`,
        it: `${baseUrl}/it/blog/${post.slug}`,
        'x-default': `${baseUrl}/en/blog/${post.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}/blog/${post.slug}`,
      siteName: 'The Happy Salad',
      type: 'article',
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt || undefined,
      locale: locale === 'pt' ? 'pt_PT' : locale === 'fr' ? 'fr_FR' : locale === 'it' ? 'it_IT' : 'en_US',
      ...(fullImage && {
        images: [
          {
            url: fullImage,
            width: 1200,
            height: 630,
            alt: imageAlt,
          },
        ],
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(fullImage && { images: [fullImage] }),
    },
    robots: post.published ? undefined : { index: false, follow: false },
  };
}

// ============================================
// Page Component
// ============================================
export default async function BlogPostPage({
  params,
  searchParams,
}: {
  params: { locale: string; slug: string };
  searchParams: { preview?: string };
}) {
  const preview = searchParams.preview === 'true';
  const data = await getPostData(params.slug, preview);
  const locale = (params.locale || 'en') as keyof typeof translations;
  const t = translations[locale] || translations.en;

  if (!data?.post) notFound();

  const { post, relatedPosts } = data;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';
  const getField = (item: any, field: string) => item[`${field}_${locale}`] || item[`${field}_en`] || '';

  const title = getField(post, 'title');
  const content = getField(post, 'content');
  const excerpt = getField(post, 'excerpt');
  const author = getField(post, 'author') || 'The Happy Salad';
  const readTime = getReadingTime(content);
  const fullImage = getFullImageUrl(post.featuredImage);
  const imageAlt = post.imageAlt || title;

  // ============================================
  // JSON-LD: BlogPosting schema
  // ============================================
  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: excerpt,
    url: `${baseUrl}/${locale}/blog/${post.slug}`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${baseUrl}/${locale}/blog/${post.slug}`,
    },
    datePublished: post.publishedAt,
    ...(post.updatedAt && { dateModified: post.updatedAt }),
    author: {
      '@type': 'Organization',
      name: author,
      url: baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'The Happy Salad',
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/images/brand/logos/trademark-dark-transparent.png`,
      },
    },
    ...(fullImage && {
      image: {
        '@type': 'ImageObject',
        url: fullImage,
        ...(imageAlt && { name: imageAlt }),
      },
    }),
    inLanguage: locale === 'pt' ? 'pt-PT' : locale === 'fr' ? 'fr-FR' : locale === 'it' ? 'it-IT' : 'en',
    wordCount: content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length,
    ...(post.tags?.length > 0 && {
      keywords: post.tags.map((tag: BlogTag) => getField(tag, 'name')).join(', '),
    }),
  };

  // ============================================
  // JSON-LD: BreadcrumbList schema
  // ============================================
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: t.home,
        item: `${baseUrl}/${locale}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: t.blog,
        item: `${baseUrl}/${locale}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: `${baseUrl}/${locale}/blog/${post.slug}`,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-white">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Preview Banner */}
      {preview && !post.published && (
        <div className="bg-amber-400 text-amber-900 px-4 py-3 text-center text-sm font-medium">
          {t.previewBanner}
        </div>
      )}

      {/* Header */}
      <section className="bg-[#013036] text-white pt-8 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Breadcrumb navigation (visible + semantic) */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-sm text-white/60">
              <li>
                <Link href={`/${locale}`} className="hover:text-white transition-colors">
                  {t.home}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/${locale}/blog`} className="hover:text-white transition-colors">
                  {t.blog}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-white/90 truncate max-w-[200px] md:max-w-none" aria-current="page">
                {title}
              </li>
            </ol>
          </nav>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {post.tags.map((tag: BlogTag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 text-white text-sm rounded-full"
                >
                  <Tag className="w-3.5 h-3.5" />
                  {getField(tag, 'name')}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight text-white">
            {title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-white/70">
            {post.publishedAt && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <time dateTime={post.publishedAt}>
                  {new Date(post.publishedAt).toLocaleDateString(locale, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{readTime} {t.minRead}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Image with proper alt text */}
      {post.featuredImage && (
        <section className="container mx-auto px-4 max-w-4xl -mt-8">
          <div className="aspect-video rounded-2xl overflow-hidden shadow-xl">
            <img
              src={post.featuredImage}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      )}

      {/* Content */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <article
            className="prose prose-lg max-w-none 
              prose-headings:text-[#013036] prose-headings:font-bold
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
              prose-p:text-gray-700 prose-p:leading-relaxed
              prose-a:text-[#013036] prose-a:font-medium prose-a:no-underline hover:prose-a:underline
              prose-img:rounded-xl prose-img:shadow-lg
              prose-ul:my-4 prose-li:text-gray-700
              prose-blockquote:border-l-4 prose-blockquote:border-[#F9AF17] prose-blockquote:bg-[#CCE3C3]/20 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-blockquote:not-italic"
            dangerouslySetInnerHTML={{ __html: content }}
          />

          {/* Tags at bottom */}
          {post.tags?.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-gray-500 mr-2">Tags:</span>
                {post.tags.map((tag: BlogTag) => (
                  <Link
                    key={tag.id}
                    href={`/${locale}/blog?tag=${tag.slug}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#CCE3C3]/40 text-[#013036] text-sm font-medium rounded-full hover:bg-[#CCE3C3]/60 transition-colors"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    {getField(tag, 'name')}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Posts */}
      {relatedPosts && relatedPosts.length > 0 && (
        <section className="py-16 bg-[#FAFAFA]">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-[#013036] text-center mb-10">
              {t.relatedPosts}
            </h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {relatedPosts.map((related: BlogPost) => {
                const relatedTitle = getField(related, 'title');
                const relatedExcerpt = getField(related, 'excerpt');
                const relatedReadTime = getReadingTime(getField(related, 'content'));
                const relatedImageAlt = related.imageAlt || relatedTitle;

                return (
                  <article
                    key={related.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                  >
                    <Link href={`/${locale}/blog/${related.slug}`} className="block">
                      <div className="aspect-[16/10] bg-gray-100 relative overflow-hidden">
                        {related.featuredImage ? (
                          <img
                            src={related.featuredImage}
                            alt={relatedImageAlt}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#CCE3C3] to-[#013036]/20">
                            <span className="text-4xl">🥗</span>
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="p-5">
                      {related.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {related.tags.slice(0, 2).map((tag: BlogTag) => (
                            <span
                              key={tag.id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#CCE3C3]/40 text-[#013036] text-xs font-medium rounded-full"
                            >
                              {getField(tag, 'name')}
                            </span>
                          ))}
                        </div>
                      )}

                      <Link href={`/${locale}/blog/${related.slug}`}>
                        <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-[#013036] transition-colors line-clamp-2">
                          {relatedTitle}
                        </h3>
                      </Link>

                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">{relatedExcerpt}</p>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{relatedReadTime} {t.minRead}</span>
                        </div>
                        <Link
                          href={`/${locale}/blog/${related.slug}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#013036] hover:text-[#F9AF17] transition-colors"
                        >
                          {t.readMore}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Back */}
      <section className="py-8 border-t">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link
            href={`/${locale}/blog`}
            className="inline-flex items-center gap-2 text-[#013036] hover:text-[#F9AF17] font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.backToBlog}
          </Link>
        </div>
      </section>
    </main>
  );
}
