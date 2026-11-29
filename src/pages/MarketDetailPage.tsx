import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react';
import { CurrencyConverterWidget } from '../components/CurrencyConverterWidget';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { InteractiveMarketChart } from '../components/InteractiveMarketChart';
import { ProduceMarketPanel } from '../components/ProduceMarketPanel';
import { SeoHead } from '../components/SeoHead';
import { NewsCard } from '../components/cards/NewsCard';
import { trackPlatformEvent } from '../context/SiteConfigContext';
import { getMarketCategoryBySlug, MARKET_CATEGORIES } from '../data/marketCategories';
import type { CurrencyResponse, MarketQuote, MarketsResponse, NewsItem } from '../types';
import {
  formatDataModeLabel,
  formatInteger,
  formatNumber,
  formatTimestamp,
} from '../utils/formatters';
import { getCategoryCardSummary } from '../utils/marketHelpers';

function QuoteMiniGrid({ quotes }: { quotes: MarketQuote[] }) {
  if (quotes.length === 0) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {quotes.map((q) => {
        const isPos = (q.change ?? 0) >= 0;
        return (
          <div
            key={q.symbol}
            className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 flex flex-col justify-between space-y-2.5"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#FFFFFF] mb-1">
                <span className="font-mono font-semibold text-[#3B82F6]">{q.symbol}</span>
                <span>{formatDataModeLabel(q.dataMode)}</span>
              </div>
              <div className="text-sm font-bold text-[#3B82F6]">{q.name}</div>
              <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                <span className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF]">
                  {q.price !== null ? `${q.currency} ${formatNumber(q.price, 2)}` : 'Unavailable'}
                </span>
                {q.changePercent !== null && (
                  <span
                    className={`text-xs font-mono font-semibold tabular-nums ${
                      isPos ? 'text-[#22C55E]' : 'text-[#EF4444]'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {formatNumber(q.changePercent, 2)}%
                  </span>
                )}
              </div>
              <div className="text-xs text-[#FFFFFF] mt-1">
                Unit: {q.unit}
                {q.previousClose !== null ? ` · Prev. Close: ${formatNumber(q.previousClose, 2)}` : ''}
              </div>
              {q.exchangeTimezone && (
                <div className="text-[11px] text-[#FFFFFF] mt-0.5">
                  {q.exchangeTimezone}
                  {q.tradingHoursNote ? ` · ${q.tradingHoursNote}` : ''}
                </div>
              )}
            </div>
            <div className="text-[11px] text-[#FFFFFF] border-t border-zinc-800 pt-2 flex justify-between gap-2">
              <span className="truncate">{q.sourceName}</span>
              <span className="tabular-nums shrink-0">{formatTimestamp(q.lastUpdated)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MarketDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const category = getMarketCategoryBySlug(slug) ?? MARKET_CATEGORIES[0];

  const [markets, setMarkets] = useState<MarketsResponse | null>(null);
  const [currency, setCurrency] = useState<CurrencyResponse | null>(null);
  const [companyQuotes, setCompanyQuotes] = useState<MarketQuote[]>([]);
  const [allNews, setAllNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDetailData = async () => {
    setLoading(true);
    try {
      const promises: Promise<Response>[] = [
        fetch('/api/markets'),
        fetch('/api/currency?base=USD'),
        fetch('/api/news?category=All'),
      ];
      if (category.slug === 'stocks') {
        promises.push(fetch('/api/companies/quotes?tickers=AAPL,MSFT,NVDA,AMZN,MEBL.KA,SYS.KA'));
      }
      const results = await Promise.all(promises);
      setMarkets((await results[0].json()) as MarketsResponse);
      setCurrency((await results[1].json()) as CurrencyResponse);
      const newsJson = (await results[2].json()) as { items?: NewsItem[] };
      if (Array.isArray(newsJson.items)) setAllNews(newsJson.items);

      if (results[3]) {
        const coJson = (await results[3].json()) as { quotes?: Record<string, MarketQuote> };
        if (coJson.quotes) setCompanyQuotes(Object.values(coJson.quotes));
      } else {
        setCompanyQuotes([]);
      }
    } catch {
      // Handled via null/unavailable UI states
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    trackPlatformEvent({ path: `/markets/${category.slug}`, marketSlug: category.slug });
    void loadDetailData();
  }, [category.slug]);

  const summary = useMemo(
    () => getCategoryCardSummary(category, markets, currency, 'Global Markets'),
    [category, markets, currency],
  );

  const categoryQuotes = useMemo(() => {
    const qList = markets?.quotes ?? [];
    switch (category.slug) {
      case 'gold':
        return qList.filter((q) => ['GC=F', 'PL=F', 'PA=F'].includes(q.symbol));
      case 'silver':
        return qList.filter((q) => ['SI=F', 'GC=F'].includes(q.symbol));
      case 'crude-oil':
        return qList.filter((q) => ['BZ=F', 'CL=F'].includes(q.symbol));
      case 'natural-gas':
        return qList.filter((q) => ['NG=F', 'BZ=F'].includes(q.symbol));
      case 'fuel':
        return qList.filter((q) => q.category === 'fuel' || q.symbol === 'BZ=F');
      case 'stocks':
        return qList.filter((q) => q.category === 'index');
      case 'indices':
        return qList.filter((q) => q.category === 'index');
      case 'crypto':
        return qList.filter((q) => q.category === 'crypto');
      case 'agriculture':
        return qList.filter((q) => q.category === 'commodity');
      case 'industrial-metals':
        return qList.filter((q) => q.category === 'industrial_metal');
      case 'food-commodities':
        return qList.filter((q) => q.category === 'food_commodity');
      case 'bonds':
        return qList.filter((q) => q.category === 'bond');
      default:
        return [];
    }
  }, [category.slug, markets]);

  const relevantNews = useMemo(() => {
    const matched = allNews.filter((n) => {
      const hay = `${n.title} ${n.summary} ${n.category}`.toLowerCase();
      return category.newsMatchTerms.some((term) => hay.includes(term));
    });
    if (matched.length >= 3) return matched.slice(0, 6);
    const fin = allNews.filter((n) => ['Financial', 'Business', 'Economy'].includes(n.category));
    return [...matched, ...fin.filter((f) => !matched.some((m) => m.id === f.id))].slice(0, 6);
  }, [allNews, category.newsMatchTerms]);

  const relatedCategories = useMemo(
    () =>
      category.relatedSlugs
        .map((s) => getMarketCategoryBySlug(s))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [category.relatedSlugs],
  );

  const bullion = markets?.pakistanBullion;
  const usdPkr = currency?.rates?.['PKR'];
  const gbp = currency?.rates?.['GBP'];
  const eur = currency?.rates?.['EUR'];
  const aed = currency?.rates?.['AED'];
  const sar = currency?.rates?.['SAR'];
  const inr = currency?.rates?.['INR'];
  const crossRate = (from?: number, to?: number) => (!from || !to ? null : to / from);

  return (
    <>
      <SeoHead
        title={`${category.name} – Live Prices, Charts & Analysis | Daily Life Helper`}
        description={category.tagline}
        path={`/markets/${category.slug}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Top Breadcrumb + Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/markets"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22C55E] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to All 15 Global Markets</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              void loadDetailData();
            }}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] bg-zinc-900 border border-zinc-700 hover:border-[#22C55E] rounded-lg transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh Live Data</span>
          </button>
        </div>

        {/* Hero Poster + Primary Live Telemetry */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-5 min-h-[260px] bg-black">
            <ImageWithFallback
              src={category.poster}
              alt={category.posterAlt}
              eager
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#FFFFFF]">
                <span className="font-semibold text-[#3B82F6]">{category.shortTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{summary.statusLabel}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] leading-tight">
                {category.name}
              </h1>
              <p className="text-sm text-[#FFFFFF] leading-relaxed">{category.tagline}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-zinc-800">
              <div>
                <div className="text-xs text-[#FFFFFF]">Latest Benchmark</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF] mt-1">
                  {loading && !markets ? 'Loading...' : summary.latestPriceText}
                </div>
                <div className="text-xs text-[#FFFFFF] mt-0.5">{summary.currencyUnitText}</div>
              </div>

              <div>
                <div className="text-xs text-[#FFFFFF]">Today&apos;s Movement</div>
                {summary.changePercent !== null ? (
                  <div
                    className={`mt-1 inline-flex items-center gap-1 text-xl font-bold font-mono tabular-nums ${
                      summary.changePercent >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
                    }`}
                  >
                    {summary.changePercent >= 0 ? (
                      <TrendingUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {summary.changePercent >= 0 ? '+' : ''}
                      {formatNumber(summary.changePercent, 2)}%
                    </span>
                  </div>
                ) : (
                  <div className="text-base font-mono text-[#FFFFFF] mt-1">Daily Auction / Spot</div>
                )}
                <div className="text-xs text-[#FFFFFF] mt-0.5">Prev: {summary.previousCloseText}</div>
              </div>

              <div>
                <div className="text-xs text-[#FFFFFF]">Source &amp; Timestamp</div>
                <div className="text-xs font-semibold text-[#FFFFFF] mt-1.5">{summary.sourceName}</div>
                <div className="text-xs text-[#FFFFFF] mt-0.5 tabular-nums">
                  {formatTimestamp(summary.lastUpdated)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Historical Price Chart (1D, 1W, 1M, 6M, 1Y) */}
        <section className="space-y-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Historical Price Chart</h2>
            <p className="text-xs text-[#FFFFFF] mt-1">
              Interactive 1D, 1W, 1M, 6M, and 1Y price trajectory from official/exchange historical series.
            </p>
          </div>
          <InteractiveMarketChart symbols={category.chartSymbols} defaultRange="1M" />
        </section>

        {/* Category-Specific Data Tables & Tools */}
        {category.slug === 'gold' && bullion && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#3B82F6]">
                  Gold 24K, 22K, 21K &amp; 18K Rates (Pakistan Spot-Derived PKR)
                </h2>
                <p className="text-xs text-[#FFFFFF] mt-0.5">
                  Derived from Gold ${formatNumber(bullion.xauUsdUsed, 2)}/oz × USD/PKR {formatNumber(bullion.usdToPkrUsed, 2)}
                </p>
              </div>
              <span className="text-xs text-[#FFFFFF] tabular-nums">{formatTimestamp(bullion.lastUpdated)}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-zinc-950 text-xs text-[#3B82F6] border-b border-zinc-800">
                  <tr>
                    <th className="py-3 px-6 font-semibold">Gold Purity</th>
                    <th className="py-3 px-6 font-semibold text-right">Per Gram (PKR)</th>
                    <th className="py-3 px-6 font-semibold text-right">Per 10 Grams (PKR)</th>
                    <th className="py-3 px-6 font-semibold text-right">Per Tola 11.664g (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 font-mono tabular-nums text-[#FFFFFF]">
                  <tr>
                    <td className="py-3 px-6 font-sans font-semibold text-[#FFFFFF]">24K Gold (999.9 Pure)</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram24k)}</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.per10Grams24k)}</td>
                    <td className="py-3 px-6 text-right font-bold text-[#22C55E]">{formatInteger(bullion.perTola24k)}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-sans font-medium">22K Gold (916 Jewelry)</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram22k)}</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram22k * 10)}</td>
                    <td className="py-3 px-6 text-right font-semibold">{formatInteger(bullion.perTola22k)}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-sans font-medium">21K Gold (875)</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram21k)}</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram21k * 10)}</td>
                    <td className="py-3 px-6 text-right font-semibold">{formatInteger(bullion.perTola21k)}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-6 font-sans font-medium">18K Gold (750)</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram18k)}</td>
                    <td className="py-3 px-6 text-right">{formatInteger(bullion.perGram18k * 10)}</td>
                    <td className="py-3 px-6 text-right font-semibold">{formatInteger(bullion.perTola18k)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {category.slug === 'silver' && bullion && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#3B82F6]">
              Silver Pricing — Per Gram, Troy Ounce, Tola &amp; Kilogram
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono tabular-nums">
              <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4">
                <div className="text-xs font-sans text-[#FFFFFF]">Per Gram (PKR)</div>
                <div className="text-xl font-bold text-[#FFFFFF] mt-1">PKR {formatInteger(bullion.silverPerGramPkr)}</div>
              </div>
              <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4">
                <div className="text-xs font-sans text-[#FFFFFF]">Per Tola (PKR)</div>
                <div className="text-xl font-bold text-[#22C55E] mt-1">PKR {formatInteger(bullion.silverPerTolaPkr)}</div>
              </div>
              <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4">
                <div className="text-xs font-sans text-[#FFFFFF]">Per Troy Ounce</div>
                <div className="text-xl font-bold text-[#FFFFFF] mt-1">${formatNumber(bullion.xagUsdUsed, 2)}</div>
                <div className="text-[11px] text-[#FFFFFF] mt-0.5">PKR {formatInteger(bullion.silverPerOuncePkr)}</div>
              </div>
              <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4">
                <div className="text-xs font-sans text-[#FFFFFF]">Per Kilogram (1000g)</div>
                <div className="text-xl font-bold text-[#FFFFFF] mt-1">PKR {formatInteger(bullion.silverPerKgPkr)}</div>
                <div className="text-[11px] text-[#FFFFFF] mt-0.5">
                  ${formatNumber(bullion.xagUsdUsed * 32.1507, 2)} USD
                </div>
              </div>
            </div>
          </section>
        )}

        {(category.slug === 'vegetables' || category.slug === 'fruits') && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              {category.slug === 'vegetables'
                ? 'City-Wise Vegetable Mandi Rates'
                : 'City-Wise Fruit Mandi Rates'}
            </h2>
            <ProduceMarketPanel
              mode={category.slug === 'vegetables' ? 'vegetables' : 'fruits'}
              initialData={markets?.produceSnapshot}
            />
          </section>
        )}

        {category.slug === 'fuel' && markets?.fuelPakistan && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#3B82F6]">
                Pakistan Official Fuel Prices (PSO / OGRA)
              </h2>
              <a
                href="https://psopk.com/en/fuels/fuel-prices"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C55E] hover:underline"
              >
                <span>Verify on PSO Portal</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="divide-y divide-zinc-800">
              {markets.fuelPakistan.map((f) => (
                <div key={f.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#FFFFFF]">{f.name}</div>
                    <div className="text-xs text-[#FFFFFF]">
                      Effective: {f.effectiveDate} · {f.note}
                    </div>
                  </div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#22C55E] shrink-0">
                    {f.price !== null ? `${f.currency} ${formatNumber(f.price, 2)} / ${f.unit.replace('per ', '')}` : 'Unavailable'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {category.slug === 'bonds' && markets?.bondsSummary && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#3B82F6]">Official U.S. Treasury Daily Par Yield Curve</h2>
                <p className="text-xs text-[#FFFFFF] mt-0.5">
                  Published Date: {markets.bondsSummary.yieldCurveDate || 'Latest available'} · {markets.bondsSummary.sourceName}
                </p>
              </div>
              <a
                href={markets.bondsSummary.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C55E] hover:underline"
              >
                <span>Treasury.gov</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="p-5 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3 font-mono tabular-nums">
              {markets.bondsSummary.usTreasuryCurve.map((pt) => (
                <div key={pt.maturity} className="rounded-lg bg-zinc-950 border border-zinc-800 p-3 text-center">
                  <div className="text-xs font-sans text-[#FFFFFF]">{pt.maturity}</div>
                  <div className="text-base font-bold text-[#22C55E] mt-1">{formatNumber(pt.yieldPct, 2)}%</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {category.slug === 'forex' && (
          <section className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {[
                { label: 'USD / PKR', val: usdPkr, dec: 2 },
                { label: 'GBP / PKR', val: crossRate(gbp, usdPkr), dec: 2 },
                { label: 'EUR / PKR', val: crossRate(eur, usdPkr), dec: 2 },
                { label: 'AED / PKR', val: crossRate(aed, usdPkr), dec: 2 },
                { label: 'SAR / PKR', val: crossRate(sar, usdPkr), dec: 2 },
                { label: 'USD / INR', val: inr, dec: 2 },
                { label: 'USD / GBP', val: gbp, dec: 4 },
                { label: 'USD / EUR', val: eur, dec: 4 },
              ].map((p) => (
                <div key={p.label} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <div className="text-xs text-[#FFFFFF]">{p.label}</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#22C55E] mt-1">
                    {typeof p.val === 'number' ? formatNumber(p.val, p.dec) : '—'}
                  </div>
                </div>
              ))}
            </div>
            <CurrencyConverterWidget showHistoryChart />
          </section>
        )}

        {category.slug === 'agriculture' && markets?.produceSnapshot?.crops && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800">
              <h2 className="text-lg font-bold text-[#3B82F6]">
                Pakistan Official Wholesale Grain &amp; Sugar Mandi Rates (AMIS Punjab)
              </h2>
            </div>
            <div className="divide-y divide-zinc-800">
              {markets.produceSnapshot.crops.map((crop) => (
                <div key={crop.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#FFFFFF]">{crop.name}</div>
                    <div className="text-xs text-[#FFFFFF]">
                      {crop.city}, Pakistan · {crop.unit} · {crop.dateLabel}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-base font-bold text-[#22C55E]">
                      {crop.perKgEstimate !== null ? `PKR ${formatNumber(crop.perKgEstimate, 1)} / kg` : 'Unavailable'}
                    </div>
                    {crop.fqpPrice !== null && (
                      <div className="text-xs text-[#FFFFFF]">FQP: PKR {formatInteger(crop.fqpPrice)} / 100kg</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {categoryQuotes.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Live Exchange Benchmarks</h2>
            <QuoteMiniGrid quotes={categoryQuotes} />
          </section>
        )}

        {category.slug === 'stocks' && companyQuotes.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Selected Global &amp; PSX Equities</h2>
            <QuoteMiniGrid quotes={companyQuotes} />
          </section>
        )}

        {/* Market Overview & Price Factors */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Market Overview</h2>
            <p className="text-sm text-[#FFFFFF] leading-relaxed">{category.overview}</p>
            <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4 text-xs text-[#FFFFFF] leading-relaxed">
              <strong className="text-[#3B82F6]">Pricing Methodology &amp; Local vs. Global Distinction: </strong>
              {category.distinctionNote}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Key Factors Affecting Prices</h2>
            <ul className="space-y-2.5 text-sm text-[#FFFFFF] list-disc pl-5">
              {category.factors.map((f) => (
                <li key={f} className="leading-relaxed">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Relevant Market News */}
        {relevantNews.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-zinc-800">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Latest Relevant Market News</h2>
              <Link to="/news" className="text-sm font-semibold text-[#22C55E] hover:underline">
                Open Live News Center
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relevantNews.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Related Market Categories */}
        <section className="space-y-5 pt-4 border-t border-zinc-800">
          <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Related Market Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedCategories.map((rel) => (
              <Link
                key={rel.slug}
                to={`/markets/${rel.slug}`}
                className="group rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-[#22C55E]/60 transition-colors flex flex-col"
              >
                <div className="aspect-[16/10] bg-zinc-950 overflow-hidden">
                  <ImageWithFallback
                    src={rel.poster}
                    alt={rel.posterAlt}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="text-xs font-semibold text-[#3B82F6]">{rel.shortTitle}</div>
                    <h3 className="text-base font-bold text-[#3B82F6] mt-0.5 group-hover:text-[#22C55E] transition-colors">
                      {rel.name}
                    </h3>
                    <p className="text-xs text-[#FFFFFF] mt-1 line-clamp-2">{rel.tagline}</p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C55E] pt-1">
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
