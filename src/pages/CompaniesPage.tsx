import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, ExternalLink } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import { COMPANY_PROFILES } from '../data/companies';
import type { MarketQuote } from '../types';
import { formatNumber, formatShortDate } from '../utils/formatters';

const INDUSTRIES = [
  'All',
  'Technology',
  'Banking & Finance',
  'E-commerce',
  'Automobile',
  'Telecommunications',
  'Startups & Fintech',
];

export function CompaniesPage() {
  const [industry, setIndustry] = useState('All');
  const [quotes, setQuotes] = useState<Record<string, MarketQuote>>({});

  useEffect(() => {
    const tickers = COMPANY_PROFILES.map((c) => c.ticker).filter(Boolean).join(',');
    if (!tickers) return;
    fetch(`/api/companies/quotes?tickers=${encodeURIComponent(tickers)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.quotes) setQuotes(d.quotes);
      })
      .catch(() => setQuotes({}));
  }, []);

  const filtered = useMemo(() => {
    if (industry === 'All') return COMPANY_PROFILES;
    return COMPANY_PROFILES.filter((c) => c.industry === industry);
  }, [industry]);

  return (
    <>
      <SeoHead
        title="Company Reviews & Business Profiles – Daily Life Helper"
        description="Structured business profiles, products, public market data, strengths, limitations, and verified corporate links across global and Pakistani technology, banking, telecom, and auto leaders."
        path="/companies"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#3B82F6]">
              <Building2 className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
              <span>Global &amp; Regional Business Profiles</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] leading-tight">
              Company Reviews &amp; Verified Corporate Profiles
            </h1>
            <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
              Objective overview profiles covering major international technology firms, banks, e-commerce platforms, automotive manufacturers, and telecommunications providers—paired with live delayed stock quotes where publicly listed.
            </p>
            <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 text-xs text-[#FFFFFF]">
              <strong className="text-[#3B82F6]">Transparency Notice:</strong> Strengths and limitations reflect independent editorial analysis, kept strictly separate from public customer feedback summaries. Daily Life Helper does not publish fabricated star scores or unverified testimonials.
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px] bg-black">
            <ImageWithFallback
              src="/src/assets/images/poster_companies_profiles_1795784132959.jpg"
              alt="Modern international corporate glass headquarters buildings at twilight"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        <div className="flex flex-wrap gap-1.5">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => setIndustry(ind)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                industry === ind
                  ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                  : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((co) => {
            const q = co.ticker ? quotes[co.ticker] : undefined;
            return (
              <article
                key={co.slug}
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center font-mono text-xs font-bold text-[#22C55E] shrink-0">
                        {co.shortMark}
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-[#3B82F6]">{co.name}</h2>
                        <div className="text-xs text-[#FFFFFF]">
                          {co.industry} · {co.country} · Est. {co.founded}
                        </div>
                      </div>
                    </div>

                    {q?.price !== null && q?.price !== undefined && (
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-sm font-bold text-[#FFFFFF]">
                          {q.currency} {formatNumber(q.price, 2)}
                        </div>
                        {q.changePercent !== null && (
                          <div className={`text-xs font-semibold ${q.changePercent >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                            {q.changePercent >= 0 ? '+' : ''}
                            {q.changePercent}%
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-[#FFFFFF] leading-relaxed">{co.overview}</p>

                  <div className="text-xs text-[#FFFFFF] space-y-1">
                    <div>
                      <span className="text-[#3B82F6] font-semibold">Headquarters:</span> {co.headquarters}
                    </div>
                    <div>
                      <span className="text-[#3B82F6] font-semibold">Products &amp; Services:</span> {co.products.join(' · ')}
                    </div>
                    <div>
                      <span className="text-[#3B82F6] font-semibold">Recent Developments:</span> {co.recentDevelopments}
                    </div>
                    <div>
                      <span className="text-[#3B82F6] font-semibold">Public Financial Context:</span> {co.financialSummary}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800 text-xs">
                    <div className="space-y-1.5">
                      <div className="font-semibold text-[#22C55E]">Editorial Analysis: Strengths</div>
                      <ul className="space-y-1 text-[#FFFFFF]">
                        {co.editorialStrengths.map((s) => (
                          <li key={s} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-semibold text-[#EF4444]">Editorial Analysis: Limitations</div>
                      <ul className="space-y-1 text-[#FFFFFF] list-disc pl-4">
                        {co.editorialLimitations.map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 text-xs text-[#FFFFFF] leading-relaxed">
                    <span className="font-semibold text-[#3B82F6]">Public Feedback Context: </span>
                    {co.publicFeedbackSummary}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#FFFFFF]">Editorial review: {formatShortDate(co.lastReviewed)}</span>
                  <div className="flex flex-wrap gap-3">
                    {co.sourceLinks.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </>
  );
}
