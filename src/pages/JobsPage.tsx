import { useEffect, useState } from 'react';
import { AlertCircle, Briefcase, ExternalLink, RefreshCw, Search, ShieldAlert, X } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ScopedAnnouncementBanner } from '../components/ScopedAnnouncementBanner';
import { SeoHead } from '../components/SeoHead';
import { OFFICIAL_CAREER_PORTALS } from '../data/careerPortals';
import type { JobsResponse } from '../types';
import { formatDataModeLabel, formatTimestamp } from '../utils/formatters';

const JOB_CATEGORIES = [
  'All',
  'Remote / WFH',
  'Technology',
  'Engineering',
  'Banking & Finance',
  'Education',
  'Healthcare',
  'Internships',
  'International',
  'Business & Operations',
];

const REGIONS = ['Worldwide', 'Pakistan', 'Europe', 'North America', 'Asia', 'Middle East'];

export function JobsPage() {
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('Worldwide');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<JobsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadJobs = async (cat: string, reg: string, q: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (cat !== 'All') params.set('category', cat);
      if (reg !== 'Worldwide') params.set('region', reg);
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/jobs?${params.toString()}`);
      setData((await res.json()) as JobsResponse);
    } catch {
      setData({
        items: [],
        sourceSummary: 'Remotive & Arbeitnow + Official Pakistan Portals',
        lastUpdated: new Date().toISOString(),
        dataMode: 'unavailable',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      loadJobs(category, region, query);
    }, 180);
    return () => clearTimeout(t);
  }, [category, region, query]);

  return (
    <>
      <SeoHead
        title="Jobs, Careers & Official Government Portals – Daily Life Helper"
        description="Browse verified remote, international, technology, engineering, banking, and education jobs alongside official Pakistan government (FPSC, PPSC, NJP) and HEC scholarship portals."
        path="/jobs"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <ScopedAnnouncementBanner section="jobs" />
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3B82F6]">
              <Briefcase className="w-4 h-4" aria-hidden="true" />
              <span>Global Careers &amp; Official Recruitment Gateways</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] leading-tight">
              Jobs, Remote Roles &amp; Official Career Portals
            </h1>
            <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
              Active remote and international opportunities sourced from verified public job APIs alongside direct official links to Pakistan government commissions, central banking, UN careers, and scholarships.
            </p>
            <div className="rounded-lg bg-zinc-950 border border-[#EF4444]/50 p-3.5 flex items-start gap-2.5 text-xs text-[#FFFFFF] leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-[#EF4444]">Job Scam Protection Notice:</strong> Legitimate employers, UN agencies, and government commissions never request upfront recruitment fees, visa processing deposits, or mobile wallet transfers. Always verify the official application domain before sharing documents.
              </span>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px] bg-black">
            <ImageWithFallback
              src="/src/assets/images/poster_jobs_careers_1795784132722.jpg"
              alt="Modern business campus atrium with professionals working at laptops"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Official Pakistan Government & Scholarship Portals */}
        <section className="space-y-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              Official Pakistan Government, Banking &amp; Scholarship Portals
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-1">
              Direct verified gateways where official government vacancies and fully funded scholarships are published.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {OFFICIAL_CAREER_PORTALS.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 hover:border-[#22C55E] transition-colors flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#3B82F6]">{portal.category}</div>
                  <h3 className="text-base font-semibold text-[#3B82F6] leading-snug">{portal.name}</h3>
                  <p className="text-xs text-[#FFFFFF] leading-relaxed">{portal.description}</p>
                </div>
                <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-[#FFFFFF]">{portal.country}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#22C55E]">
                    <span>Visit Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Live International & Remote Job Listings */}
        <section className="space-y-5 pt-4 border-t border-zinc-800">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
                Verified Remote &amp; International Vacancies
              </h2>
              <p className="text-xs text-[#FFFFFF] mt-1 tabular-nums">
                {data?.sourceSummary ?? 'Remotive & Arbeitnow'} · {data ? formatDataModeLabel(data.dataMode) : 'Loading'} · Updated:{' '}
                {formatTimestamp(data?.lastUpdated)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#FFFFFF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Role, company, or skill..."
                  className="w-full pl-9 pr-8 py-2 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear job search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#FFFFFF] hover:text-[#EF4444]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                aria-label="Filter jobs by region"
                className="px-3 py-2 text-xs text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => loadJobs(category, region, query)}
                disabled={loading}
                aria-label="Refresh job feed"
                className="p-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:border-[#22C55E] text-[#FFFFFF]"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {JOB_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  category === c
                    ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                    : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-44 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
              ))}
            </div>
          ) : data?.items.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.items.slice(0, 24).map((job) => (
                <article
                  key={job.id}
                  className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col justify-between space-y-4 hover:border-[#22C55E] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#FFFFFF]">
                      <span className="font-semibold text-[#3B82F6]">{job.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.employmentType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#22C55E] font-medium">{job.verificationStatus}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#3B82F6]">{job.title}</h3>
                    <div className="text-xs text-[#FFFFFF]">
                      {job.company} · {job.city}, {job.country}
                    </div>
                    <div className="text-xs text-[#FFFFFF] space-y-1 pt-1">
                      <div>
                        <span className="font-semibold text-[#3B82F6]">Qualifications / Stack:</span> {job.qualifications}
                      </div>
                      <div>
                        <span className="font-semibold text-[#22C55E]">Disclosed Salary:</span> {job.salary}
                      </div>
                      <div>
                        <span className="font-semibold text-[#EF4444]">Deadline:</span> {job.deadline}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-[#FFFFFF] tabular-nums">
                      {job.sourceName} · {formatTimestamp(job.publishedAt)}
                    </span>
                    <a
                      href={job.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#22C55E] hover:underline shrink-0"
                    >
                      <span>Original Application Link</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-8 text-center space-y-2">
              <AlertCircle className="w-6 h-6 text-[#EF4444] mx-auto" />
              <p className="text-base font-semibold text-[#EF4444]">No Matching Live Vacancies</p>
              <p className="text-sm text-[#FFFFFF]">
                {data?.error ?? 'Try switching Region to Worldwide or clearing your search filter.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
