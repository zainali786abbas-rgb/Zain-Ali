import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Clock,
  Coins,
  Download,
  ExternalLink,
  Globe,
  Moon,
  Search,
  Sun,
  Trash2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { usePersonalStore } from '../context/PersonalStoreContext';
import { useTheme } from '../context/ThemeContext';
import { MARKET_CATEGORIES } from '../data/marketCategories';
import type { MarketsResponse, PriceAlertRule } from '../types';
import { formatNumber, formatTimestamp } from '../utils/formatters';

export function DashboardPage() {
  const { selectedCity } = useCity();
  const { theme, toggleTheme } = useTheme();
  const {
    bookmarks,
    favouriteMarkets,
    favouriteCountries,
    recentSearches,
    recentlyViewed,
    tasks,
    toggleBookmark,
    toggleFavouriteMarket,
    toggleFavouriteCountry,
    clearSearchHistory,
    exportAllData,
    clearAllPersonalData,
    recordView,
  } = usePersonalStore();

  const [markets, setMarkets] = useState<MarketsResponse | null>(null);
  const [alerts, setAlerts] = useState<PriceAlertRule[]>([]);

  useEffect(() => {
    recordView({ title: 'My Personal Dashboard', path: '/dashboard', category: 'Workspace' });
    fetch('/api/markets').then((r) => r.json()).then(setMarkets).catch(() => {});
    fetch('/api/alerts').then((r) => r.json()).then((d) => setAlerts(Array.isArray(d.alerts) ? d.alerts : [])).catch(() => {});
  }, [recordView]);

  const savedNews = bookmarks.filter((b) => b.type === 'news');
  const savedArticles = bookmarks.filter((b) => b.type === 'article');
  const savedInfographics = bookmarks.filter((b) => b.type === 'infographic');

  const favMarketObjs = MARKET_CATEGORIES.filter((m) => favouriteMarkets.includes(m.slug));

  const handleExport = () => {
    const blob = new Blob([exportAllData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zain-glob-dashboard-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <SeoHead
        title="My Personal Dashboard – Saved Bookmarks, Markets, Alerts & Preferences | Daily Life Helper"
        description="Access your saved news, articles, infographics, favourite markets and countries, active price alerts, recent searches, and theme preferences."
        path="/dashboard"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Personal Workspace · {selectedCity.name}, {selectedCity.country}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              My Personal Information Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5">
              Everything saved in your browser alongside live market quotes and server-side price alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white hover:border-emerald-500"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={clearAllPersonalData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Local Data</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link to="/price-alerts" className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 hover:border-emerald-500/60">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Active Price Alerts</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-500 mt-1">
              {alerts.filter((a) => a.active).length}
            </div>
          </Link>
          <Link to="/planner" className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 hover:border-emerald-500/60">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Pending Planner Tasks</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {tasks.filter((t) => !t.completed).length}
            </div>
          </Link>
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Saved Bookmarks</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {bookmarks.length}
            </div>
          </div>
          <Link to="/world-explorer" className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 hover:border-emerald-500/60">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Favourite Countries</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {favouriteCountries.length}
            </div>
          </Link>
        </div>

        {/* Favourite Markets & Countries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Coins className="w-5 h-5 text-emerald-500" />
                <span>Favourite Markets</span>
              </h2>
              <Link to="/markets" className="text-xs font-semibold text-emerald-500 hover:underline">Manage in Markets</Link>
            </div>
            <div className="space-y-2.5">
              {favMarketObjs.map((m) => {
                const firstQuote = markets?.quotes.find((q) => q.symbol === m.primarySymbol);
                return (
                  <div key={m.slug} className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                    <Link to={`/markets/${m.slug}`} className="font-semibold text-sm text-slate-900 dark:text-white hover:text-emerald-400">
                      {m.name}
                    </Link>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono tabular-nums text-emerald-500">
                        {firstQuote?.price ? formatNumber(firstQuote.price, 2) : 'Live Hub'}
                      </span>
                      <button type="button" onClick={() => toggleFavouriteMarket(m.slug)} className="text-xs text-slate-400 hover:text-rose-500">
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-500" />
                <span>Favourite Countries &amp; Recent Searches</span>
              </h2>
              <Link to="/world-explorer" className="text-xs font-semibold text-emerald-500 hover:underline">World Explorer</Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {favouriteCountries.map((code) => (
                <div key={code} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs">
                  <img src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`} alt={code} className="w-5 h-3.5 rounded-xs" referrerPolicy="no-referrer" />
                  <span className="font-mono font-semibold">{code}</span>
                  <button type="button" onClick={() => toggleFavouriteCountry(code)} className="text-slate-400 hover:text-rose-500">×</button>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-zinc-400 flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5" /> Recent Searches
                </span>
                {recentSearches.length > 0 && (
                  <button type="button" onClick={clearSearchHistory} className="text-emerald-500 hover:underline">
                    Clear History
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.length === 0 ? (
                  <span className="text-xs text-slate-500 dark:text-zinc-500">No search history recorded yet.</span>
                ) : (
                  recentSearches.map((q) => (
                    <Link
                      key={q}
                      to={`/search?q=${encodeURIComponent(q)}`}
                      className="px-2.5 py-1 rounded-md bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs hover:border-emerald-500"
                    >
                      {q}
                    </Link>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Saved News, Articles & Infographics */}
        <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-5">
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-emerald-500" />
            <span>Saved News ({savedNews.length}), Articles ({savedArticles.length}) &amp; Infographics ({savedInfographics.length})</span>
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Click the Bookmark icon on any News card, Article, or Infographic poster to save it here for quick reading.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarks.map((b) => (
                <div key={b.id} className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-500 uppercase">{b.type}</div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 line-clamp-2">{b.title}</div>
                    {b.subtitle && <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{b.subtitle}</div>}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-zinc-800 text-xs">
                    {b.isExternal ? (
                      <a href={b.url} target="_blank" rel="noopener noreferrer" className="text-emerald-500 font-semibold inline-flex items-center gap-1">
                        <span>Open</span> <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link to={b.url} className="text-emerald-500 font-semibold">Open</Link>
                    )}
                    <button type="button" onClick={() => toggleBookmark(b)} className="text-slate-400 hover:text-rose-500">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active Price Alerts & Recently Viewed */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-500" />
                <span>Price Alert Summary</span>
              </h2>
              <Link to="/price-alerts" className="text-xs font-semibold text-emerald-500 hover:underline">Manage Alerts</Link>
            </div>
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} className="text-xs p-3 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex justify-between">
                <span className="font-medium text-slate-900 dark:text-white">{a.assetLabel}</span>
                <span className="font-mono text-emerald-500">{a.condition} {a.targetValue}</span>
              </div>
            ))}
            {alerts.length === 0 && <p className="text-xs text-slate-500 dark:text-zinc-400">No active price alerts configured.</p>}
          </section>

          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-500" />
              <span>Recently Viewed Hubs</span>
            </h2>
            {recentlyViewed.slice(0, 6).map((v) => (
              <Link key={v.path} to={v.path} className="block text-xs p-3 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 hover:border-emerald-500 flex items-center justify-between">
                <span className="font-medium text-slate-900 dark:text-white">{v.title}</span>
                <span className="text-slate-500 dark:text-zinc-400 tabular-nums">{formatTimestamp(v.viewedAt)}</span>
              </Link>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
