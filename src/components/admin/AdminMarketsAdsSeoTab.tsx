import { FormEvent, useEffect, useState } from 'react';
import {
  Bell,
  Coins,
  Megaphone,
  Play,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  AdControlSettings,
  AdPlacementId,
  MarketCategoryControl,
  MarketControlSettings,
  SeoControlSettings,
} from '../../context/SiteConfigContext';
import { MARKET_CATEGORIES } from '../../data/marketCategories';
import type { PriceAlertRule } from '../../types';
import type { MediaAssetItem } from './adminTypes';

interface AdminMarketsAdsSeoTabProps {
  mode: 'markets' | 'seo' | 'ads';
  marketControls: MarketControlSettings;
  seoConfig: SeoControlSettings;
  adConfig: AdControlSettings;
  alerts: PriceAlertRule[];
  mediaAssets: MediaAssetItem[];
  onApiCall: (url: string, options: RequestInit, successMsg?: string) => Promise<boolean>;
}

const AD_SLOTS: Array<{ id: AdPlacementId; label: string; location: string }> = [
  { id: 'homepage_mid', label: 'Homepage Mid Slot', location: 'Appears midway through homepage sections' },
  { id: 'markets_top', label: 'Markets Header Banner', location: 'Appears above the 15 Market Cards' },
  { id: 'news_feed', label: 'News Feed Banner', location: 'Appears inside /news below header' },
  { id: 'article_inline', label: 'Article Inline Slot', location: 'Appears within article reader body' },
  { id: 'article_sidebar', label: 'Article Sidebar Box', location: 'Appears in article detail sidebar' },
];

export function AdminMarketsAdsSeoTab({
  mode,
  marketControls,
  seoConfig,
  adConfig,
  alerts,
  mediaAssets,
  onApiCall,
}: AdminMarketsAdsSeoTabProps) {
  const [mcDraft, setMcDraft] = useState<MarketControlSettings>(marketControls);
  const [seoDraft, setSeoDraft] = useState<SeoControlSettings>(seoConfig);
  const [adsDraft, setAdsDraft] = useState<AdControlSettings>(adConfig);
  const [newRoutePath, setNewRoutePath] = useState('/markets');
  const [busy, setBusy] = useState(false);

  useEffect(() => setMcDraft(marketControls), [marketControls]);
  useEffect(() => setSeoDraft(seoConfig), [seoConfig]);
  useEffect(() => setAdsDraft(adConfig), [adConfig]);

  const getCategoryCtrl = (slug: string): MarketCategoryControl =>
    mcDraft.categoryControls[slug] ?? {
      enabled: true,
      posterUrl: '',
      providerPreference: 'auto',
      featured: false,
      customNote: '',
    };

  const updateCategoryCtrl = (slug: string, patch: Partial<MarketCategoryControl>) => {
    const cur = getCategoryCtrl(slug);
    setMcDraft((prev) => ({
      ...prev,
      categoryControls: {
        ...prev.categoryControls,
        [slug]: { ...cur, ...patch },
      },
    }));
  };

  if (mode === 'markets') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              Global Markets &amp; Price Alerts Control Center
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Enable or hide individual market categories, override posters, configure currency/bullion units, and run threshold alert checks.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onApiCall(
                '/api/admin/markets/controls',
                { method: 'PUT', body: JSON.stringify(mcDraft) },
                'Market controls saved and applied live.',
              );
              setBusy(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save Market Controls'}</span>
          </button>
        </div>

        {/* Global Market Preferences */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Default Display Currency</label>
            <select
              value={mcDraft.defaultCurrency}
              onChange={(e) => setMcDraft({ ...mcDraft, defaultCurrency: e.target.value as MarketControlSettings['defaultCurrency'] })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            >
              {['PKR', 'USD', 'EUR', 'GBP', 'AED', 'SAR'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Primary Bullion Unit</label>
            <select
              value={mcDraft.bullionUnit}
              onChange={(e) => setMcDraft({ ...mcDraft, bullionUnit: e.target.value as MarketControlSettings['bullionUnit'] })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            >
              <option value="tola">Tola (11.664g Pakistan Standard)</option>
              <option value="gram">Per Gram</option>
              <option value="oz">Troy Ounce</option>
            </select>
          </div>

          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-[#FFFFFF] cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={mcDraft.showDerivedPakistanRates}
                onChange={(e) => setMcDraft({ ...mcDraft, showDerivedPakistanRates: e.target.checked })}
                className="accent-[#22C55E]"
              />
              <span>Show Spot-Derived Pakistan Gold/Silver Rates</span>
            </label>
          </div>
        </div>

        {/* 15 Market Categories Grid */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#22C55E]" />
            <span>15 Market Categories Control ({MARKET_CATEGORIES.length})</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {MARKET_CATEGORIES.map((cat) => {
              const ctrl = getCategoryCtrl(cat.slug);
              return (
                <div
                  key={cat.slug}
                  className={`rounded-xl border p-4 space-y-2.5 ${
                    ctrl.enabled
                      ? 'bg-zinc-950 border-zinc-800'
                      : 'bg-zinc-950/60 border-[#EF4444]/40 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-sm text-[#3B82F6] truncate">{cat.name}</div>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={ctrl.enabled}
                        onChange={(e) => updateCategoryCtrl(cat.slug, { enabled: e.target.checked })}
                        className="accent-[#22C55E]"
                      />
                      <span className={ctrl.enabled ? 'text-[#22C55E] font-semibold' : 'text-[#EF4444] font-semibold'}>
                        {ctrl.enabled ? 'Visible' : 'Hidden'}
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={ctrl.providerPreference}
                      onChange={(e) =>
                        updateCategoryCtrl(cat.slug, {
                          providerPreference: e.target.value as MarketCategoryControl['providerPreference'],
                        })
                      }
                      aria-label={`Provider preference for ${cat.name}`}
                      className="px-2 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 text-[#FFFFFF]"
                    >
                      <option value="auto">Provider: Auto</option>
                      <option value="yahoo_finance">Yahoo Finance</option>
                      <option value="exchange_rate_api">ExchangeRate API</option>
                      <option value="amis_pakistan">AMIS Pakistan</option>
                      <option value="pso_reference">PSO Fuel Ref</option>
                    </select>

                    <label className="inline-flex items-center justify-end gap-1.5 cursor-pointer text-[#FFFFFF]">
                      <input
                        type="checkbox"
                        checked={ctrl.featured}
                        onChange={(e) => updateCategoryCtrl(cat.slug, { featured: e.target.checked })}
                        className="accent-[#22C55E]"
                      />
                      <span>Feature First</span>
                    </label>
                  </div>

                  <input
                    type="text"
                    value={ctrl.posterUrl}
                    onChange={(e) => updateCategoryCtrl(cat.slug, { posterUrl: e.target.value })}
                    placeholder="Custom poster URL (blank = default)"
                    className="w-full px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                  />

                  {mediaAssets.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => e.target.value && updateCategoryCtrl(cat.slug, { posterUrl: e.target.value })}
                      aria-label={`Pick poster for ${cat.name}`}
                      className="w-full px-2 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[#FFFFFF]"
                    >
                      <option value="">Choose from Media Library...</option>
                      {mediaAssets.map((m) => (
                        <option key={m.id} value={m.url}>{m.title}</option>
                      ))}
                    </select>
                  )}

                  <input
                    type="text"
                    value={ctrl.customNote}
                    onChange={(e) => updateCategoryCtrl(cat.slug, { customNote: e.target.value })}
                    placeholder="Optional market badge/note..."
                    className="w-full px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Server-Side Price Alerts Queue */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#22C55E]" />
              <span>Configured Price Alerts ({alerts.length})</span>
            </h3>
            <button
              type="button"
              onClick={() =>
                void onApiCall('/api/admin/alerts/check', { method: 'POST' }, 'Price alerts evaluated against live quotes.')
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-700 hover:border-[#22C55E] text-[#FFFFFF]"
            >
              <Play className="w-3 h-3 text-[#22C55E]" />
              <span>Run Alert Check Now</span>
            </button>
          </div>

          {alerts.length === 0 ? (
            <p className="text-xs text-[#FFFFFF]">No threshold alerts created yet.</p>
          ) : (
            <div className="divide-y divide-zinc-800 text-xs">
              {alerts.map((a) => (
                <div key={a.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#3B82F6]">{a.assetLabel}</span>
                    <span className="text-[#FFFFFF] mx-2">·</span>
                    <span className="font-mono text-[#22C55E]">{a.condition} {a.targetValue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/alerts/${encodeURIComponent(a.id)}`,
                          { method: 'PATCH', body: JSON.stringify({ active: !a.active }) },
                          'Alert status updated.',
                        )
                      }
                      className={`px-2.5 py-1 rounded-md border font-semibold ${
                        a.active ? 'border-[#22C55E]/50 text-[#22C55E]' : 'border-zinc-700 text-[#FFFFFF]'
                      }`}
                    >
                      {a.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/alerts/${encodeURIComponent(a.id)}`,
                          { method: 'DELETE' },
                          'Price alert deleted.',
                        )
                      }
                      className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'seo') {
    const saveSeo = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      await onApiCall(
        '/api/admin/seo',
        { method: 'PUT', body: JSON.stringify(seoDraft) },
        'SEO rules, metadata, robots.txt & sitemap updated.',
      );
      setBusy(false);
    };

    return (
      <form onSubmit={saveSeo} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              SEO, Indexing, Robots.txt &amp; Sitemap Center
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Control global meta defaults, search verification tokens, dynamic /robots.txt, /sitemap.xml, and per-page overrides.
            </p>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save SEO Settings'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <div className="lg:col-span-7 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#22C55E]" />
              <span>Global Meta Tags &amp; Search Engine Policies</span>
            </h3>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Global Meta Description Override</label>
              <textarea
                rows={2}
                value={seoDraft.siteDescription}
                onChange={(e) => setSeoDraft({ ...seoDraft, siteDescription: e.target.value })}
                placeholder="Default platform description for search engines (120-160 characters recommended)"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 resize-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Global Keywords</label>
              <input
                type="text"
                value={seoDraft.keywords}
                onChange={(e) => setSeoDraft({ ...seoDraft, keywords: e.target.value })}
                placeholder="gold price pakistan, psx kse100, live news, weather, daily life tools"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Default Social Share (OG) Image URL</label>
                <input
                  type="text"
                  value={seoDraft.defaultOgImage}
                  onChange={(e) => setSeoDraft({ ...seoDraft, defaultOgImage: e.target.value })}
                  placeholder="/media-uploads/..."
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Google Site Verification Code</label>
                <input
                  type="text"
                  value={seoDraft.googleSiteVerification}
                  onChange={(e) => setSeoDraft({ ...seoDraft, googleSiteVerification: e.target.value })}
                  placeholder="google-site-verification content"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Twitter / X Handle</label>
                <input
                  type="text"
                  value={seoDraft.twitterHandle}
                  onChange={(e) => setSeoDraft({ ...seoDraft, twitterHandle: e.target.value })}
                  placeholder="@dailylifehelper"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Robots.txt Disallow Paths (comma separated)</label>
                <input
                  type="text"
                  value={seoDraft.robotsDisallowPaths.join(', ')}
                  onChange={(e) =>
                    setSeoDraft({
                      ...seoDraft,
                      robotsDisallowPaths: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-[#FFFFFF] cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={seoDraft.indexingEnabled}
                  onChange={(e) => setSeoDraft({ ...seoDraft, indexingEnabled: e.target.checked })}
                  className="accent-[#22C55E]"
                />
                <span>Allow Search Engine Indexing (robots)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-[#FFFFFF] cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={seoDraft.sitemapEnabled}
                  onChange={(e) => setSeoDraft({ ...seoDraft, sitemapEnabled: e.target.checked })}
                  className="accent-[#22C55E]"
                />
                <span>Serve Dynamic /sitemap.xml</span>
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Per-Route SEO Overrides &amp; Health</h3>
            <div className="flex gap-2">
              <select
                value={newRoutePath}
                onChange={(e) => setNewRoutePath(e.target.value)}
                aria-label="Route to add SEO override"
                className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
              >
                {['/', '/markets', '/news', '/weather', '/sports', '/jobs', '/articles', '/tools', '/ai-assistant', '/privacy'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!seoDraft.routeOverrides[newRoutePath]) {
                    setSeoDraft({
                      ...seoDraft,
                      routeOverrides: {
                        ...seoDraft.routeOverrides,
                        [newRoutePath]: { title: '', description: '', keywords: '', noIndex: false },
                      },
                    });
                  }
                }}
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] font-semibold hover:border-[#22C55E]"
              >
                Add Route
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {Object.entries(seoDraft.routeOverrides).length === 0 ? (
                <p className="text-[#FFFFFF]">
                  No per-page overrides added yet. Pick a route above to customize its title/description/noindex.
                </p>
              ) : (
                Object.entries(seoDraft.routeOverrides).map(([route, ov]) => (
                  <div key={route} className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-[#22C55E]">{route}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...seoDraft.routeOverrides };
                          delete next[route];
                          setSeoDraft({ ...seoDraft, routeOverrides: next });
                        }}
                        className="text-[#EF4444] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={ov.title}
                      onChange={(e) =>
                        setSeoDraft({
                          ...seoDraft,
                          routeOverrides: { ...seoDraft.routeOverrides, [route]: { ...ov, title: e.target.value } },
                        })
                      }
                      placeholder="Custom Page Title"
                      className="w-full px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                    />
                    <input
                      type="text"
                      value={ov.description}
                      onChange={(e) =>
                        setSeoDraft({
                          ...seoDraft,
                          routeOverrides: { ...seoDraft.routeOverrides, [route]: { ...ov, description: e.target.value } },
                        })
                      }
                      placeholder="Custom Meta Description"
                      className="w-full px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                    />
                    <label className="inline-flex items-center gap-1.5 text-[#FFFFFF] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ov.noIndex}
                        onChange={(e) =>
                          setSeoDraft({
                            ...seoDraft,
                            routeOverrides: { ...seoDraft.routeOverrides, [route]: { ...ov, noIndex: e.target.checked } },
                          })
                        }
                        className="accent-[#EF4444]"
                      />
                      <span>Set noindex on this route</span>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </form>
    );
  }

  // ADS & MONETIZATION MODE
  const saveAds = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await onApiCall(
      '/api/admin/ads',
      { method: 'PUT', body: JSON.stringify(adsDraft) },
      'Ad placements and monetization controls saved.',
    );
    setBusy(false);
  };

  return (
    <form onSubmit={saveAds} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            Advertisements &amp; Monetization Slots
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Configure Google AdSense Publisher ID or clean direct sponsor placements. Disabled slots take zero layout space.
          </p>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{busy ? 'Saving...' : 'Save Ad Settings'}</span>
        </button>
      </div>

      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="flex items-center">
          <label className="flex items-center gap-2 text-[#FFFFFF] font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={adsDraft.adsEnabled}
              onChange={(e) => setAdsDraft({ ...adsDraft, adsEnabled: e.target.checked })}
              className="accent-[#22C55E]"
            />
            <span>Enable Advertisements Platform-Wide</span>
          </label>
        </div>

        <div>
          <label className="block font-semibold text-[#FFFFFF] mb-1">AdSense Publisher ID (Optional)</label>
          <input
            type="text"
            value={adsDraft.adsensePublisherId}
            onChange={(e) => setAdsDraft({ ...adsDraft, adsensePublisherId: e.target.value })}
            placeholder="ca-pub-0000000000000000"
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 font-mono"
          />
        </div>

        <div>
          <label className="block font-semibold text-[#FFFFFF] mb-1">Disclosure Label Text</label>
          <input
            type="text"
            value={adsDraft.adLabelText}
            onChange={(e) => setAdsDraft({ ...adsDraft, adLabelText: e.target.value })}
            placeholder="Advertisement"
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        {AD_SLOTS.map((slot) => {
          const cfg = adsDraft.placements[slot.id] ?? {
            enabled: false,
            slotId: '',
            format: 'auto' as const,
            customHeadline: '',
            customLinkUrl: '',
            customImageUrl: '',
          };
          const updateSlot = (patch: Partial<typeof cfg>) => {
            setAdsDraft({
              ...adsDraft,
              placements: {
                ...adsDraft.placements,
                [slot.id]: { ...cfg, ...patch },
              },
            });
          };
          return (
            <div key={slot.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm text-[#3B82F6]">{slot.label}</div>
                  <div className="text-[11px] text-[#FFFFFF]">{slot.location}</div>
                </div>
                <input
                  type="checkbox"
                  checked={cfg.enabled}
                  onChange={(e) => updateSlot({ enabled: e.target.checked })}
                  aria-label={`Toggle ${slot.label}`}
                  className="accent-[#22C55E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cfg.slotId}
                  onChange={(e) => updateSlot({ slotId: e.target.value })}
                  placeholder="AdSense Slot ID"
                  className="px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 font-mono text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
                <select
                  value={cfg.format}
                  onChange={(e) => updateSlot({ format: e.target.value as 'auto' | 'banner' | 'rectangle' })}
                  className="px-2 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                >
                  <option value="auto">Auto</option>
                  <option value="banner">Banner</option>
                  <option value="rectangle">Rectangle</option>
                </select>
              </div>

              <input
                type="text"
                value={cfg.customHeadline}
                onChange={(e) => updateSlot({ customHeadline: e.target.value })}
                placeholder="Direct Sponsor Headline (fallback)"
                className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
              <input
                type="text"
                value={cfg.customLinkUrl}
                onChange={(e) => updateSlot({ customLinkUrl: e.target.value })}
                placeholder="Destination URL (https:// or /...)"
                className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
              <input
                type="text"
                value={cfg.customImageUrl}
                onChange={(e) => updateSlot({ customImageUrl: e.target.value })}
                placeholder="Optional Sponsor Image URL"
                className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>
          );
        })}
      </div>
    </form>
  );
}
