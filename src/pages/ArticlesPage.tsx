import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ScopedAnnouncementBanner } from '../components/ScopedAnnouncementBanner';
import { ArticleCard } from '../components/cards/ArticleCard';
import { SeoHead } from '../components/SeoHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { ARTICLES } from '../data/articles';
import { mapCmsArticleToArticleItem } from '../utils/cmsArticles';

export function ArticlesPage() {
  const { cmsArticles } = useSiteConfig();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const allArticles = useMemo(() => {
    const mapped = cmsArticles.map(mapCmsArticleToArticleItem);
    const seen = new Set<string>();
    const combined = [...mapped, ...ARTICLES].filter((a) => {
      if (seen.has(a.slug)) return false;
      seen.add(a.slug);
      return true;
    });
    return combined;
  }, [cmsArticles]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(allArticles.map((a) => a.category)))],
    [allArticles],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allArticles.filter((a) => {
      const catOk = selectedCategory === 'All' || a.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [allArticles, selectedCategory, query]);

  return (
    <>
      <SeoHead
        title="Articles & Knowledge Hub – Daily Life Helper"
        description="Explore practical, easy-to-understand articles on gold prices, oil markets, weather forecasting, artificial intelligence, currency rates, inflation, education, and productivity."
        path="/articles"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <ScopedAnnouncementBanner section="articles" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#3B82F6] mb-1">Articles &amp; Knowledge Hub</div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
              Practical Guides &amp; Explainers ({allArticles.length} Articles)
            </h1>
            <p className="text-sm text-[#FFFFFF] mt-1.5 max-w-2xl">
              Clear headings, key takeaways first, short readable paragraphs, and verified concepts across every everyday topic.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#FFFFFF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles by topic..."
              className="w-full pl-9 pr-8 py-2.5 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear article search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#FFFFFF] hover:text-[#EF4444]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                  : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center">
            <p className="text-base font-semibold text-[#EF4444]">No matching articles found</p>
            <p className="text-sm text-[#FFFFFF] mt-1">
              Try a different keyword or select All categories.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
