import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ExternalLink, GraduationCap } from 'lucide-react';
import { GuideCard } from '../components/cards/GuideCard';
import { NewsCard } from '../components/cards/NewsCard';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import { EDUCATION_GUIDES } from '../data/guides';
import type { NewsItem } from '../types';

const SCHOLARSHIP_PROGRAMS = [
  {
    name: 'Chevening Scholarships (UK Government)',
    region: 'United Kingdom · Master’s Fully Funded',
    cycle: 'Annual Window: Aug – Nov',
    eligibility: 'Bachelor’s degree, 2+ years work experience, IELTS/English & leadership essays.',
    url: 'https://www.chevening.org/scholarships/',
  },
  {
    name: 'Fulbright Scholarship Program (USEFP Pakistan / Global)',
    region: 'United States · Master’s & PhD',
    cycle: 'Annual Window: Feb – May',
    eligibility: 'GRE score, academic transcripts, statement of purpose, and return home commitment.',
    url: 'https://www.usefp.org/',
  },
  {
    name: 'DAAD Development-Related Postgraduate (EPOS)',
    region: 'Germany · Tuition-Free & Funded',
    cycle: 'Annual Window: Aug – Oct',
    eligibility: 'Recognized Bachelor’s degree + 2 years professional experience in related sector.',
    url: 'https://www.daad.de/en/',
  },
  {
    name: 'Erasmus Mundus Joint Masters (EU)',
    region: 'European Union Multi-Country',
    cycle: 'Annual Window: Oct – Jan',
    eligibility: 'Strong academic record; consortium-specific IELTS & degree requirements.',
    url: 'https://erasmus-plus.ec.europa.eu/',
  },
  {
    name: 'Pakistan HEC Scholarships & Ehsaas / Need-Based Programs',
    region: 'Pakistan · National & Overseas',
    cycle: 'Rolling & Intake Based',
    eligibility: 'Verified Pakistani citizenship, HEC portal profile, HAT/USAT scores where required.',
    url: 'https://www.hec.gov.pk/english/scholarshipsgrants/Pages/default.aspx',
  },
  {
    name: 'DigiSkills.pk & Coursera / MIT OpenCourseWare',
    region: 'Free Online Technical & Career Learning',
    cycle: 'Open Year-Round',
    eligibility: 'Open access to freelancing, programming, data science, and engineering lectures.',
    url: 'https://digiskills.pk/',
  },
];

export function EducationHubPage() {
  const { recordView } = usePersonalStore();
  const [eduNews, setEduNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    recordView({ title: 'Education & Scholarship Hub', path: '/education', category: 'Education' });
    fetch('/api/news?category=Education')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.items)) setEduNews(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, [recordView]);

  return (
    <>
      <SeoHead
        title="Education, Global Scholarships & Learning Hub – Daily Life Helper"
        description="Explore verified Pakistan HEC and international scholarships (Chevening, Fulbright, DAAD, Erasmus), free courses, exam calendars, and education news."
        path="/education"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Education &amp; Scholarship Hub
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <GraduationCap className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Verified Scholarships, Free Courses &amp; Education Guides</span>
            </h1>
          </div>
          <Link to="/knowledge" className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300">
            Open Daily Knowledge &amp; Quiz Center
          </Link>
        </div>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-500" aria-hidden="true" />
            <span>Official Global &amp; Pakistan Scholarship Portals</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SCHOLARSHIP_PROGRAMS.map((s) => (
              <div key={s.name} className="rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{s.region}</div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">{s.name}</h3>
                  <div className="text-xs font-mono text-slate-500 dark:text-zinc-400">{s.cycle}</div>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{s.eligibility}</p>
                </div>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>Official Program Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">Study, Skill &amp; Career Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {EDUCATION_GUIDES.map((g) => <GuideCard key={g.id} guide={g} />)}
          </div>
        </section>

        {eduNews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">Live Education &amp; Academic Headlines</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {eduNews.map((item) => <NewsCard key={item.id} item={item} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
