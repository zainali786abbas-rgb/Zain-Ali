import { useEffect, useState } from 'react';
import { Building, Calculator, ShieldAlert } from 'lucide-react';
import { NewsCard } from '../components/cards/NewsCard';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { NewsItem } from '../types';
import { formatNumber } from '../utils/formatters';

const PROPERTY_GUIDES = [
  {
    title: 'Evaluating Residential & Commercial Rental Yield',
    summary: 'Gross yield = (Annual Rent / Property Purchase Price) × 100. Net yield deducts property tax, maintenance reserves, vacancy allowance, and insurance.',
  },
  {
    title: 'Land Registry & Title Verification Checklist (Pakistan & Global)',
    summary: 'Confirm verified revenue/municipal records (e.g., Punjab PLRA Arazi Record Center, Sindh Board of Revenue, or local HM Land Registry) and NOC status before committing deposits.',
  },
  {
    title: 'Interest Rates, Construction Costs & Property Cycles',
    summary: 'Central bank policy rates directly shape mortgage affordability and developer financing, while cement, steel rebar, and utility connections set baseline replacement costs.',
  },
];

export function PropertyExplorerPage() {
  const { recordView } = usePersonalStore();
  const [propertyPrice, setPropertyPrice] = useState('25000000');
  const [downPaymentPct, setDownPaymentPct] = useState('25');
  const [interestRatePct, setInterestRatePct] = useState('14');
  const [tenureYears, setTenureYears] = useState('15');
  const [monthlyRent, setMonthlyRent] = useState('110000');
  const [economyNews, setEconomyNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    recordView({ title: 'Property & Real Estate Explorer', path: '/property', category: 'Property' });
    fetch('/api/news?category=Economy')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.items)) setEconomyNews(d.items.slice(0, 4));
      })
      .catch(() => {});
  }, [recordView]);

  const price = parseFloat(propertyPrice) || 0;
  const dp = (price * (parseFloat(downPaymentPct) || 0)) / 100;
  const loanPrincipal = Math.max(0, price - dp);
  const rMonthly = (parseFloat(interestRatePct) || 0) / 100 / 12;
  const nMonths = Math.max(1, Math.round((parseFloat(tenureYears) || 1) * 12));

  const monthlyMortgage =
    loanPrincipal <= 0
      ? 0
      : rMonthly === 0
        ? loanPrincipal / nMonths
        : (loanPrincipal * rMonthly * Math.pow(1 + rMonthly, nMonths)) / (Math.pow(1 + rMonthly, nMonths) - 1);

  const rent = parseFloat(monthlyRent) || 0;
  const grossYieldPct = price > 0 ? ((rent * 12) / price) * 100 : 0;

  return (
    <>
      <SeoHead
        title="Property & Real Estate Explorer – Mortgage, Rental Yield & Guides | Daily Life Helper"
        description="Calculate home loan installments and gross rental yields, review title verification checklists, and follow macroeconomic housing news."
        path="/property"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
            Property &amp; Real Estate Explorer
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Building className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>Real Estate Guides, Mortgage &amp; Rental Yield Estimator</span>
          </h1>
        </div>

        <div className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-zinc-300">
          <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Honest Data Notice: Live residential property MLS listings require a licensed regional real-estate feed integration (Zameen/Bayut/MLS API). Zero fabricated home prices or fake listings are displayed—below are verified educational guides and interactive calculations from your own inputs.
          </span>
        </div>

        {/* Interactive Mortgage + Rental Yield Estimator */}
        <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-500" aria-hidden="true" />
            <span>Interactive Home Financing &amp; Rental Yield Calculator</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block text-slate-500 dark:text-zinc-400 mb-1">Property Value</label>
              <input type="number" min="0" value={propertyPrice} onChange={(e) => setPropertyPrice(e.target.value)} className="w-full px-3 py-2 font-mono text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700" />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-zinc-400 mb-1">Down Payment (%)</label>
              <input type="number" min="0" max="100" value={downPaymentPct} onChange={(e) => setDownPaymentPct(e.target.value)} className="w-full px-3 py-2 font-mono text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700" />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-zinc-400 mb-1">Annual Rate (%)</label>
              <input type="number" min="0" step="0.1" value={interestRatePct} onChange={(e) => setInterestRatePct(e.target.value)} className="w-full px-3 py-2 font-mono text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700" />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-zinc-400 mb-1">Tenure (Years)</label>
              <input type="number" min="1" max="40" value={tenureYears} onChange={(e) => setTenureYears(e.target.value)} className="w-full px-3 py-2 font-mono text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700" />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-zinc-400 mb-1">Expected Monthly Rent</label>
              <input type="number" min="0" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} className="w-full px-3 py-2 font-mono text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Financed Loan Amount</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {formatNumber(loanPrincipal, 0)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Estimated Monthly Installment</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                {formatNumber(monthlyMortgage, 0)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Annual Gross Rental Yield</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                {grossYieldPct.toFixed(2)}%
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PROPERTY_GUIDES.map((g) => (
            <div key={g.title} className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 space-y-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">{g.title}</h3>
              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{g.summary}</p>
            </div>
          ))}
        </section>

        {economyNews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">Macro Economy &amp; Rate Trends</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {economyNews.map((item) => <NewsCard key={item.id} item={item} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
