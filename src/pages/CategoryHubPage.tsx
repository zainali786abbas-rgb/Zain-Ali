import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../components/cards/ArticleCard';
import { GuideCard } from '../components/cards/GuideCard';
import { NewsCard } from '../components/cards/NewsCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import { ARTICLES } from '../data/articles';
import { BUSINESS_GUIDES, EDUCATION_GUIDES, TECH_GUIDES, TRAVEL_GUIDES } from '../data/guides';
import type { GuideCardItem, NewsItem } from '../types';

interface HubConfig {
  id: 'business' | 'technology' | 'education' | 'travel';
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDesc: string;
  path: string;
  image: string;
  imageAlt: string;
  guides: GuideCardItem[];
  articleCategories: string[];
  newsCategory: string;
  notice?: string;
}

const HUB_CONFIGS: Record<HubConfig['id'], HubConfig> = {
  business: {
    id: 'business',
    title: 'Business & Global Economy',
    subtitle:
      'Clear explanations of global trade, Pakistan economy, inflation, interest rates, banking fundamentals, entrepreneurship, and employment trends.',
    seoTitle: 'Business & Global Economy Guides – Daily Life Helper',
    seoDesc:
      'Understand global trade, Pakistan economic indicators, inflation, central bank interest rates, small business validation, and employment trends.',
    path: '/business',
    image: '/src/assets/images/category_markets_finance_1795780655156.jpg',
    imageAlt: 'International financial architecture and gold bullion',
    guides: BUSINESS_GUIDES,
    articleCategories: ['Business & Finance', 'Energy & Economy', 'Markets & Gold'],
    newsCategory: 'Business',
  },
  technology: {
    id: 'technology',
    title: 'Technology & Artificial Intelligence',
    subtitle:
      'Practical artificial intelligence guides, AI tools, hardware checklists, open-source software comparisons, and everyday cybersecurity habits.',
    seoTitle: 'Technology & Artificial Intelligence Hub – Daily Life Helper',
    seoDesc:
      'Explore AI explainers, software comparisons, smartphone & laptop buying checklists, cybersecurity awareness, and practical technology tutorials.',
    path: '/technology',
    image: '/src/assets/images/category_tech_ai_1795780656237.jpg',
    imageAlt: 'Precision silicon wafer and optical prism',
    guides: TECH_GUIDES,
    articleCategories: ['Technology & AI'],
    newsCategory: 'Technology',
  },
  education: {
    id: 'education',
    title: 'Education & Career',
    subtitle:
      'Verified free online learning platforms, official scholarship directories, programming roadmaps, English communication, and career preparation.',
    seoTitle: 'Education, Free Learning & Career Hub – Daily Life Helper',
    seoDesc:
      'Discover free online courses, official scholarship announcement portals, programming paths, English resources, and structured interview prep.',
    path: '/education',
    image: '/src/assets/images/category_education_travel_1795780656380.jpg',
    imageAlt: 'Sunlit modern library reading hall',
    guides: EDUCATION_GUIDES,
    articleCategories: ['Education & Career'],
    newsCategory: 'Education',
    notice:
      'Official scholarship announcements are clearly linked to government and university portals; general career and study guides represent educational advice.',
  },
  travel: {
    id: 'travel',
    title: 'Travel & Everyday Lifestyle',
    subtitle:
      'Travel checklists, official visa verification portals, popular destinations, food & nutrition essentials, home efficiency, and personal productivity.',
    seoTitle: 'Travel Guides, Visa Portals & Lifestyle – Daily Life Helper',
    seoDesc:
      'Plan international travel with official visa verification links, destination orientation, nutrition habits, home efficiency, and daily productivity tips.',
    path: '/travel',
    image: '/src/assets/images/category_weather_earth_1795780654801.jpg',
    imageAlt: 'Coastal mountain range and clouds at dawn',
    guides: TRAVEL_GUIDES,
    articleCategories: ['Travel & Lifestyle', 'Weather & Earth'],
    newsCategory: 'Health & Lifestyle',
    notice:
      'Entry and visa regulations change regularly. Always confirm final rules using the official government or IATA source and verification date shown on each card.',
  },
};

export function CategoryHubPage({ hubId }: { hubId: HubConfig['id'] }) {
  const cfg = HUB_CONFIGS[hubId];
  const [selectedSub, setSelectedSub] = useState<string>('All');
  const [relatedNews, setRelatedNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    setSelectedSub('All');
    fetch(`/api/news?category=${encodeURIComponent(cfg.newsCategory)}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.items)) {
          setRelatedNews(d.items.slice(0, 3));
        }
      })
      .catch(() => setRelatedNews([]));
  }, [cfg.newsCategory, hubId]);

  const subcategories = ['All', ...Array.from(new Set(cfg.guides.map((g) => g.subcategory)))];
  const filteredGuides =
    selectedSub === 'All'
      ? cfg.guides
      : cfg.guides.filter((g) => g.subcategory === selectedSub);

  const relatedArticles = ARTICLES.filter((a) => cfg.articleCategories.includes(a.category));

  return (
    <>
      <SeoHead title={cfg.seoTitle} description={cfg.seoDesc} path={cfg.path} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="text-xs font-semibold text-[#3B82F6]">Category Guide Hub</div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
              {cfg.title}
            </h1>
            <p className="text-base text-[#FFFFFF] leading-relaxed max-w-2xl">{cfg.subtitle}</p>
            {cfg.notice && (
              <p className="text-xs text-[#EF4444] bg-zinc-950 border border-[#EF4444]/40 rounded-lg p-3 font-medium">
                {cfg.notice}
              </p>
            )}
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/tools"
                className="px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
              >
                Open Related Tools
              </Link>
              <Link
                to="/articles"
                className="px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
              >
                Browse Knowledge Hub
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px] bg-zinc-950">
            <ImageWithFallback
              src={cfg.image}
              alt={cfg.imageAlt}
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        <section id={hubId === 'travel' ? 'lifestyle' : undefined} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              Key Guides &amp; Practical Resources
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSub(sub)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    selectedSub === sub
                      ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                      : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGuides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>
        </section>

        <section className="space-y-5 pt-4 border-t border-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">In-Depth Articles</h2>
            <Link to="/articles" className="text-sm font-semibold text-[#22C55E] hover:underline">
              View All Articles
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedArticles.map((art) => (
              <ArticleCard key={art.slug} article={art} />
            ))}
          </div>
        </section>

        {relatedNews.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#EF4444]">
                Recent {cfg.newsCategory} Headlines
              </h2>
              <Link to="/news" className="text-sm font-semibold text-[#22C55E] hover:underline">
                All News
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedNews.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
