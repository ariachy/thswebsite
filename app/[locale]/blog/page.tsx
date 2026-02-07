import { Metadata } from 'next';
import BlogFilters from './BlogFilters';

// ============================================
// Translations
// ============================================
const translations = {
  en: {
    title: 'Our Blog',
    subtitle: 'Discover healthy recipes, nutrition tips, and stories about sustainable eating.',
    noPosts: 'No posts yet. Check back soon!',
    noResults: 'No posts match your search. Try different keywords or clear filters.',
    readMore: 'Read article',
    minRead: 'min read',
    searchPlaceholder: 'Search articles...',
    allTopics: 'All Topics',
    showing: 'Showing',
    of: 'of',
    articles: 'articles',
  },
  pt: {
    title: 'Nosso Blog',
    subtitle: 'Descubra receitas saudáveis, dicas de nutrição e histórias sobre alimentação sustentável.',
    noPosts: 'Ainda não há publicações. Volte em breve!',
    noResults: 'Nenhum artigo encontrado. Tente palavras diferentes ou limpe os filtros.',
    readMore: 'Ler artigo',
    minRead: 'min de leitura',
    searchPlaceholder: 'Pesquisar artigos...',
    allTopics: 'Todos os Tópicos',
    showing: 'Mostrando',
    of: 'de',
    articles: 'artigos',
  },
  fr: {
    title: 'Notre Blog',
    subtitle: "Découvrez des recettes saines, des conseils nutritionnels et des histoires sur l'alimentation durable.",
    noPosts: 'Pas encore de publications. Revenez bientôt!',
    noResults: 'Aucun article trouvé. Essayez des mots différents ou effacez les filtres.',
    readMore: "Lire l'article",
    minRead: 'min de lecture',
    searchPlaceholder: 'Rechercher des articles...',
    allTopics: 'Tous les Sujets',
    showing: 'Affichage de',
    of: 'sur',
    articles: 'articles',
  },
  it: {
    title: 'Il Nostro Blog',
    subtitle: "Scopri ricette salutari, consigli nutrizionali e storie sull'alimentazione sostenibile.",
    noPosts: 'Nessun post ancora. Torna presto!',
    noResults: 'Nessun articolo trovato. Prova parole diverse o cancella i filtri.',
    readMore: "Leggi l'articolo",
    minRead: 'min di lettura',
    searchPlaceholder: 'Cerca articoli...',
    allTopics: 'Tutti gli Argomenti',
    showing: 'Mostrando',
    of: 'di',
    articles: 'articoli',
  },
};

// ============================================
// SEO Metadata
// ============================================
export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = (params.locale || 'en') as keyof typeof translations;
  const t = translations[locale] || translations.en;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';

  return {
    title: `${t.title} | The Happy Salad`,
    description: t.subtitle,
    alternates: {
      canonical: `${baseUrl}/${locale}/blog`,
      languages: {
        en: `${baseUrl}/en/blog`,
        pt: `${baseUrl}/pt/blog`,
        fr: `${baseUrl}/fr/blog`,
        it: `${baseUrl}/it/blog`,
      },
    },
    openGraph: {
      title: `${t.title} | The Happy Salad`,
      description: t.subtitle,
      url: `${baseUrl}/${locale}/blog`,
      siteName: 'The Happy Salad',
      type: 'website',
      locale: locale === 'pt' ? 'pt_PT' : locale === 'fr' ? 'fr_FR' : locale === 'it' ? 'it_IT' : 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${t.title} | The Happy Salad`,
      description: t.subtitle,
    },
  };
}

// ============================================
// Data Fetching
// ============================================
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
  author_en: string;
  author_pt: string;
  author_fr: string;
  author_it: string;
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

interface SectionData {
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  subtitle_en: string;
  subtitle_pt: string;
  subtitle_fr: string;
  subtitle_it: string;
}

async function getData() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  try {
    const [postsRes, tagsRes, headerRes] = await Promise.all([
      fetch(`${baseUrl}/api/blog/posts`, { cache: 'no-store' }),
      fetch(`${baseUrl}/api/blog/tags`, { cache: 'no-store' }),
      fetch(`${baseUrl}/api/pages/sections?page=blog&section=header`, { cache: 'no-store' }),
    ]);

    const postsData = postsRes.ok ? await postsRes.json() : { posts: [] };
    const tags: BlogTag[] = tagsRes.ok ? await tagsRes.json() : [];
    const header: SectionData | null = headerRes.ok ? await headerRes.json() : null;

    return { posts: postsData.posts || [], tags, header };
  } catch {
    return { posts: [], tags: [], header: null };
  }
}

// ============================================
// Page Component
// ============================================
export default async function BlogPage({ params }: { params: { locale: string } }) {
  const { posts, tags, header } = await getData();
  const locale = (params.locale || 'en') as keyof typeof translations;
  const t = translations[locale] || translations.en;

  const getField = (item: any, field: string) => {
    return item[`${field}_${locale}`] || item[`${field}_en`] || '';
  };

  // Use CMS values if available, fall back to hardcoded translations
  const pageTitle = (header && getField(header, 'title')) || t.title;
  const pageSubtitle = (header && getField(header, 'subtitle')) || t.subtitle;

  // JSON-LD structured data for blog listing
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${t.title} - The Happy Salad`,
    description: t.subtitle,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com'}/${locale}/blog`,
    publisher: {
      '@type': 'Organization',
      name: 'The Happy Salad',
      url: process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com',
    },
    ...(posts.length > 0 && {
      blogPost: posts.slice(0, 10).map((post: BlogPost) => ({
        '@type': 'BlogPosting',
        headline: getField(post, 'title'),
        description: getField(post, 'excerpt'),
        url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com'}/${locale}/blog/${post.slug}`,
        datePublished: post.publishedAt,
        author: {
          '@type': 'Organization',
          name: getField(post, 'author') || 'The Happy Salad',
        },
        ...(post.featuredImage && {
          image: post.featuredImage.startsWith('http')
            ? post.featuredImage
            : `${process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com'}${post.featuredImage}`,
        }),
      })),
    }),
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Compact Branded Header — dark bg, no dead space */}
      <section className="pt-20 md:pt-24 bg-[#013036]">
        <div className="container mx-auto px-4 py-6 md:py-8">
          {/* Trademark + line */}
          <div className="flex items-center gap-3 mb-3 md:mb-4">
            <img
              src="/images/brand/logos/trademark-dark-transparent.png"
              alt=""
              className="w-5 h-5 md:w-6 md:h-6 object-contain brightness-0 invert opacity-40"
            />
            <div className="h-px flex-1 bg-gradient-to-r from-[#CCE3C3]/30 to-transparent" />
          </div>

          {/* Title + subtitle */}
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">{pageTitle}</h1>
          <p className="text-white/40 text-xs md:text-sm max-w-md">{pageSubtitle}</p>
        </div>
      </section>

      {/* Filter Bar + Posts — client component handles filtering */}
      <BlogFilters
        posts={posts}
        tags={tags}
        locale={locale}
        translations={t}
      />
    </main>
  );
}
