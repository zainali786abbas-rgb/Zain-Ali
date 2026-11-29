import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Clock,
  Coins,
  Download,
  ExternalLink,
  Flag,
  Globe,
  LogOut,
  Moon,
  Search,
  Sun,
  Trash2,
  UserCheck,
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

  // Public member account state (Bearer token stored strictly in React memory)
  const [memberToken, setMemberToken] = useState<string | null>(null);
  const [memberUser, setMemberUser] = useState<{ id: string; name: string; email: string; status: string; joinedAt?: string } | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Platform feedback / moderation report form
  const [reportType, setReportType] = useState<'bug' | 'content' | 'market' | 'other'>('bug');
  const [reportDetails, setReportDetails] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportMsg, setReportMsg] = useState<{ ok: boolean; text: string } | null>(null);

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
    a.download = `zi-daily-life-helper-dashboard-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleMemberAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      const endpoint = authMode === 'register' ? '/api/users/register' : '/api/users/login';
      const body = authMode === 'register'
        ? { name: authName, email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        user?: { id: string; name: string; email: string; status: string; joinedAt?: string };
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token || !data.user) {
        setAuthMsg({ ok: false, text: data.error || 'Authentication failed.' });
        return;
      }
      setMemberToken(data.token);
      setMemberUser(data.user);
      setAuthPassword('');
      setAuthMsg({ ok: true, text: authMode === 'register' ? 'Account registered and signed in.' : 'Signed in successfully.' });
    } catch {
      setAuthMsg({ ok: false, text: 'Network error reaching authentication service.' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleReportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    setReportBusy(true);
    setReportMsg(null);
    try {
      const reasonLabels: Record<'bug' | 'content' | 'market' | 'other', string> = {
        bug: 'Bug or UI Issue',
        content: 'Content or Article Correction',
        market: 'Market / Price Feed Issue',
        other: 'General Platform Feedback',
      };
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: reportType === 'content' ? 'article' : 'general',
          targetId: '/dashboard',
          targetLabel: 'Dashboard Feedback',
          reason: reasonLabels[reportType],
          details: reportDetails.trim(),
          reporterEmail: memberUser?.email || '',
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setReportMsg({ ok: false, text: data.error || 'Could not submit report.' });
        return;
      }
      setReportDetails('');
      setReportMsg({ ok: true, text: 'Report submitted to the moderation team. Thank you.' });
    } catch {
      setReportMsg({ ok: false, text: 'Network error submitting report.' });
    } finally {
      setReportBusy(false);
    }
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
            <div className="text-xs font-semibold text-[#3B82F6] mb-1">
              Personal Workspace · {selectedCity.name}, {selectedCity.country}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
              My Personal Information Dashboard
            </h1>
            <p className="text-xs text-[#FFFFFF] mt-1.5">
              Everything saved in your browser alongside live market quotes and server-side price alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-[#FFFFFF] hover:border-[#22C55E]"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#3B82F6]" /> : <Moon className="w-3.5 h-3.5 text-[#3B82F6]" />}
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={clearAllPersonalData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#EF4444]/50 bg-[#B91C1C] text-[#FFFFFF] hover:bg-[#991B1B]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Local Data</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link to="/price-alerts" className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 hover:border-[#22C55E]">
            <div className="text-xs text-[#FFFFFF]">Active Price Alerts</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E] mt-1">
              {alerts.filter((a) => a.active).length}
            </div>
          </Link>
          <Link to="/planner" className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 hover:border-[#22C55E]">
            <div className="text-xs text-[#FFFFFF]">Pending Planner Tasks</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#3B82F6] mt-1">
              {tasks.filter((t) => !t.completed).length}
            </div>
          </Link>
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-xs text-[#FFFFFF]">Saved Bookmarks</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E] mt-1">
              {bookmarks.length}
            </div>
          </div>
          <Link to="/world-explorer" className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 hover:border-[#22C55E]">
            <div className="text-xs text-[#FFFFFF]">Favourite Countries</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#3B82F6] mt-1">
              {favouriteCountries.length}
            </div>
          </Link>
        </div>

        {/* Favourite Markets & Countries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#3B82F6] flex items-center gap-2">
                <Coins className="w-5 h-5 text-[#22C55E]" />
                <span>Favourite Markets</span>
              </h2>
              <Link to="/markets" className="text-xs font-semibold text-[#22C55E] hover:underline">Manage in Markets</Link>
            </div>
            <div className="space-y-2.5">
              {favMarketObjs.map((m) => {
                const firstQuote = markets?.quotes.find((q) => q.symbol === m.primarySymbol);
                return (
                  <div key={m.slug} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                    <Link to={`/markets/${m.slug}`} className="font-semibold text-sm text-[#3B82F6] hover:text-[#22C55E]">
                      {m.name}
                    </Link>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono tabular-nums text-[#22C55E]">
                        {firstQuote?.price ? formatNumber(firstQuote.price, 2) : 'Live Hub'}
                      </span>
                      <button type="button" onClick={() => toggleFavouriteMarket(m.slug)} className="text-xs text-[#EF4444] hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#3B82F6] flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#22C55E]" />
                <span>Favourite Countries &amp; Recent Searches</span>
              </h2>
              <Link to="/world-explorer" className="text-xs font-semibold text-[#22C55E] hover:underline">World Explorer</Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {favouriteCountries.map((code) => (
                <div key={code} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-[#FFFFFF]">
                  <img src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`} alt={code} className="w-5 h-3.5 rounded-xs" referrerPolicy="no-referrer" />
                  <span className="font-mono font-semibold">{code}</span>
                  <button type="button" onClick={() => toggleFavouriteCountry(code)} className="text-[#EF4444] hover:underline font-bold">×</button>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5" /> Recent Searches
                </span>
                {recentSearches.length > 0 && (
                  <button type="button" onClick={clearSearchHistory} className="text-[#EF4444] hover:underline">
                    Clear History
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.length === 0 ? (
                  <span className="text-xs text-[#FFFFFF]">No search history recorded yet.</span>
                ) : (
                  recentSearches.map((q) => (
                    <Link
                      key={q}
                      to={`/search?q=${encodeURIComponent(q)}`}
                      className="px-2.5 py-1 rounded-md bg-zinc-950 border border-zinc-800 text-xs text-[#FFFFFF] hover:border-[#22C55E]"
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
        <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-5">
          <h2 className="font-serif text-xl font-bold text-[#22C55E] flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#22C55E]" />
            <span>Saved News ({savedNews.length}), Articles ({savedArticles.length}) &amp; Infographics ({savedInfographics.length})</span>
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-[#FFFFFF]">
              Click the Bookmark icon on any News card, Article, or Infographic poster to save it here for quick reading.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarks.map((b) => (
                <div key={b.id} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-[#3B82F6] uppercase">{b.type}</div>
                    <div className="text-sm font-semibold text-[#FFFFFF] mt-0.5 line-clamp-2">{b.title}</div>
                    {b.subtitle && <div className="text-xs text-[#FFFFFF] opacity-85 mt-0.5">{b.subtitle}</div>}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-xs">
                    {b.isExternal ? (
                      <a href={b.url} target="_blank" rel="noopener noreferrer" className="text-[#22C55E] font-semibold inline-flex items-center gap-1 hover:underline">
                        <span>Open</span> <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link to={b.url} className="text-[#22C55E] font-semibold hover:underline">Open</Link>
                    )}
                    <button type="button" onClick={() => toggleBookmark(b)} className="text-[#EF4444] hover:underline">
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
          <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#3B82F6] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#22C55E]" />
                <span>Price Alert Summary</span>
              </h2>
              <Link to="/price-alerts" className="text-xs font-semibold text-[#22C55E] hover:underline">Manage Alerts</Link>
            </div>
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} className="text-xs p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex justify-between">
                <span className="font-medium text-[#FFFFFF]">{a.assetLabel}</span>
                <span className="font-mono text-[#22C55E]">{a.condition} {a.targetValue}</span>
              </div>
            ))}
            {alerts.length === 0 && <p className="text-xs text-[#FFFFFF]">No active price alerts configured.</p>}
          </section>

          <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold text-[#3B82F6] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#22C55E]" />
              <span>Recently Viewed Hubs</span>
            </h2>
            {recentlyViewed.slice(0, 6).map((v) => (
              <Link key={v.path} to={v.path} className="block text-xs p-3 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-[#22C55E] flex items-center justify-between">
                <span className="font-medium text-[#FFFFFF]">{v.title}</span>
                <span className="text-[#FFFFFF] tabular-nums">{formatTimestamp(v.viewedAt)}</span>
              </Link>
            ))}
          </section>
        </div>

        {/* Public Member Account & Issue Reporting */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-bold text-[#3B82F6] flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#22C55E]" />
                <span>Public Member Account</span>
              </h2>
              {!memberUser && (
                <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setAuthMsg(null); }}
                    className={`px-2.5 py-1 rounded-md font-semibold ${authMode === 'login' ? 'bg-[#15803D] text-[#FFFFFF]' : 'text-[#FFFFFF]'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('register'); setAuthMsg(null); }}
                    className={`px-2.5 py-1 rounded-md font-semibold ${authMode === 'register' ? 'bg-[#15803D] text-[#FFFFFF]' : 'text-[#FFFFFF]'}`}
                  >
                    Register
                  </button>
                </div>
              )}
            </div>

            {memberUser && memberToken ? (
              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                  <div className="text-sm font-semibold text-[#FFFFFF]">{memberUser.name}</div>
                  <div className="text-[#FFFFFF]">{memberUser.email}</div>
                  <div className="text-[#22C55E] font-medium">
                    Member Role · Status: {memberUser.status}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setMemberToken(null); setMemberUser(null); setAuthMsg(null); }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleMemberAuth} className="space-y-3 text-xs">
                {authMode === 'register' && (
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                )}
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password (min 6 characters)"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
                {authMsg && (
                  <div className={`px-3 py-2 rounded-lg border ${authMsg.ok ? 'bg-zinc-950 border-[#22C55E]/50 text-[#22C55E]' : 'bg-zinc-950 border-[#EF4444]/50 text-[#EF4444]'}`}>
                    {authMsg.text}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="px-4 py-2 rounded-lg bg-[#15803D] text-[#FFFFFF] font-semibold hover:bg-[#166534] disabled:opacity-50"
                >
                  {authBusy ? 'Processing...' : authMode === 'register' ? 'Create Member Account' : 'Sign In'}
                </button>
              </form>
            )}
          </section>

          <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#EF4444] flex items-center gap-2">
              <Flag className="w-5 h-5 text-[#EF4444]" />
              <span>Report Platform Issue or Data Correction</span>
            </h2>
            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as 'bug' | 'content' | 'market' | 'other')}
                aria-label="Issue category"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="bug">Technical / Broken Link</option>
                <option value="market">Market Price / Unit Question</option>
                <option value="content">Article / News Correction</option>
                <option value="other">Other Feedback</option>
              </select>
              <textarea
                rows={3}
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe the issue or data correction so our moderation team can inspect it..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 resize-none focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
              {reportMsg && (
                <div className={`px-3 py-2 rounded-lg border ${reportMsg.ok ? 'bg-zinc-950 border-[#22C55E]/50 text-[#22C55E]' : 'bg-zinc-950 border-[#EF4444]/50 text-[#EF4444]'}`}>
                  {reportMsg.text}
                </div>
              )}
              <button
                type="submit"
                disabled={reportBusy || !reportDetails.trim()}
                className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] font-semibold disabled:opacity-50"
              >
                {reportBusy ? 'Submitting...' : 'Submit Report'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
