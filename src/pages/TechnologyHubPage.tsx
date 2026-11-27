import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu } from 'lucide-react';
import { ArticleCard } from '../components/cards/ArticleCard';
import { GuideCard } from '../components/cards/GuideCard';
import { NewsCard } from '../components/cards/NewsCard';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import { ARTICLES } from '../data/articles';
import { TECH_GUIDES } from '../data/guides';
import type { NewsItem } from '../types';

const TECH_TOPICS = ['All', 'Technology', 'AI', 'Science'];

export function TechnologyHubPage() {
  const { recordView } = usePersonalStore();
  const [topic, setTopic] = useState('All');
  const [techNews, setTechNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recordView({ title: 'Technology & AI Hub', path: '/technology', category: 'Technology' });
  }, [recordView]);

  useEffect(() => {
    setLoading(true);
    const cat = topic === 'All' ? 'Technology' : topic;
    fetch(`/api/news?category=${encodeURIComponent(cat)}`)
      .then((r) => r.json())
      .then((d) => setTechNews(Array.isArray(d.items) ? d.items.slice(0, 6) : []))
      .catch(() => setTechNews([]))
      .finally(() => setLoading(false));
  }, [topic]);

  const techArticles = ARTICLES.filter((a) => a.category === 'Technology & AI' || a.category === 'Science & Innovation');

  return (
    <>
      <SeoHead
        title="Technology, AI, Cybersecurity & Innovation Hub – Daily Life Helper"
        description="Live Technology, Artificial Intelligence, Space, and Science news paired with practical software, hardware, and cybersecurity guides."
        path="/technology"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Technology &amp; Innovation Hub
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Cpu className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>AI, Computing, Cybersecurity &amp; Science News</span>
            </h1>
          </div>
          <Link to="/ai-assistant" className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300">
            Launch AI Daily Assistant
          </Link>
        </div>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">Live Tech, AI &amp; Science Headlines</h2>
            <div className="flex flex-wrap gap-1.5">
              {TECH_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    topic === t
                      ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-semibold'
                      : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-emerald-500'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="text-xs text-slate-500 dark:text-zinc-400">Loading technology feeds...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {techNews.map((item) => <NewsCard key={item.id} item={item} />)}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">Practical Technology &amp; Security Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TECH_GUIDES.map((g) => <GuideCard key={g.id} guide={g} />)}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">In-Depth Tech &amp; AI Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {techArticles.map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
        </section>
      </div>
    </>
  );
}
