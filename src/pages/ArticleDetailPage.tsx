import { FormEvent, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, ExternalLink, Flag, Share2 } from 'lucide-react';
import { AdPlacementSlot } from '../components/AdPlacementSlot';
import { ScopedAnnouncementBanner } from '../components/ScopedAnnouncementBanner';
import { ArticleCard } from '../components/cards/ArticleCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { ARTICLES } from '../data/articles';
import { mapCmsArticleToArticleItem } from '../utils/cmsArticles';
import { formatShortDate } from '../utils/formatters';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { cmsArticles } = useSiteConfig();
  const [copied, setCopied] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate or outdated information');
  const [reportDetails, setReportDetails] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  const article = useMemo(() => {
    const cmsMatch = cmsArticles.find((a) => a.slug === slug);
    if (cmsMatch) return mapCmsArticleToArticleItem(cmsMatch);
    return ARTICLES.find((a) => a.slug === slug);
  }, [cmsArticles, slug]);

  if (!article) {
    return (
      <>
        <SeoHead
          title="Article Not Found | ZI Daily Life Helper"
          description="The requested knowledge article could not be located on ZI Daily Life Helper."
          path={`/articles/${slug ?? ''}`}
        />
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-serif text-3xl font-bold text-[#EF4444]">Article Not Found</h1>
          <p className="text-sm text-[#FFFFFF]">
            The requested article could not be located in our Knowledge Hub.
          </p>
          <Link
            to="/articles"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg"
          >
            Browse All Articles
          </Link>
        </div>
      </>
    );
  }

  const related = ARTICLES.filter((a) => article.relatedSlugs.includes(a.slug));
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleReportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReportStatus(null);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'article',
          targetId: article.slug,
          targetLabel: article.title,
          reporterEmail: reportEmail.trim() || 'Reader',
          reason: reportReason,
          details: reportDetails.trim(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && json.ok) {
        setReportStatus('Thank you. Your editorial report has been forwarded to moderation.');
        setReportDetails('');
      } else {
        setReportStatus(json.error || 'Could not submit report.');
      }
    } catch {
      setReportStatus('Network error submitting report.');
    }
  };

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.summary,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      articleSection: article.category,
      author: {
        '@type': 'Organization',
        name: article.author ?? 'Daily Life Helper Editorial Desk',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Daily Life Helper',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Articles', item: `${window.location.origin}/articles` },
        { '@type': 'ListItem', position: 3, name: article.title },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={`${article.title} – Daily Life Helper`}
        description={article.summary}
        path={`/articles/${article.slug}`}
        schema={schemas}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <ScopedAnnouncementBanner section="articles" />

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#FFFFFF]">
          <Link to="/" className="hover:text-[#22C55E]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/articles" className="hover:text-[#22C55E]">
            Articles
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#3B82F6] font-semibold truncate">{article.category}</span>
        </nav>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#FFFFFF]">
            <span className="font-semibold text-[#3B82F6]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>By {article.author ?? 'Daily Life Helper Editorial Desk'}</span>
            <span aria-hidden="true">·</span>
            <span>Published {formatShortDate(article.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {formatShortDate(article.updatedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readingTime}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] leading-tight">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#FFFFFF] leading-relaxed">{article.summary}</p>

          {article.isEditorialProfile && (
            <div className="rounded-lg bg-zinc-900 border border-[#EF4444]/40 px-4 py-2.5 text-xs text-[#EF4444]">
              Editorial Profile Attribution: This is an original analytical profile written by our editorial desk, not a direct celebrity interview.
            </div>
          )}

          {/* Share & Report Options */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[#FFFFFF] mr-1">
                <Share2 className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                Share:
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] text-[#FFFFFF]"
              >
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${article.title} — ${currentUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] text-[#FFFFFF]"
              >
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] text-[#FFFFFF]"
              >
                X / Twitter
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] text-[#FFFFFF]"
              >
                LinkedIn
              </a>
            </div>

            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-[#EF4444] hover:underline transition-colors"
            >
              <Flag className="w-3 h-3" aria-hidden="true" />
              <span>Report Issue</span>
            </button>
          </div>

          {reportOpen && (
            <form
              onSubmit={handleReportSubmit}
              className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 space-y-3 text-xs"
            >
              <div className="font-semibold text-[#3B82F6]">Flag Editorial or Factual Issue</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                >
                  <option>Inaccurate or outdated information</option>
                  <option>Broken link or missing visual</option>
                  <option>Spam or policy concern</option>
                  <option>Other editorial feedback</option>
                </select>
                <input
                  type="email"
                  value={reportEmail}
                  onChange={(e) => setReportEmail(e.target.value)}
                  placeholder="Your email (optional)"
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>
              <textarea
                rows={2}
                required
                minLength={5}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe what needs review..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#22C55E]">{reportStatus}</span>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#15803D] text-[#FFFFFF] font-semibold hover:bg-[#166534]"
                >
                  Submit Report
                </button>
              </div>
            </form>
          )}
        </header>

        <div className="aspect-[16/9] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800">
          <ImageWithFallback
            src={article.image}
            alt={article.imageAlt}
            eager
            className="w-full h-full object-cover"
          />
        </div>

        <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
          <h2 className="text-base font-bold text-[#22C55E]">Key Highlights at a Glance</h2>
          <ul className="space-y-2.5">
            {article.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[#FFFFFF] leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <AdPlacementSlot slotId="article_inline" />

        <div className="space-y-8 max-w-prose">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">{section.heading}</h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-base text-[#FFFFFF] leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <AdPlacementSlot slotId="article_sidebar" />

        {article.sources && article.sources.length > 0 && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Verified Reference Sources</h2>
            <div className="flex flex-wrap gap-4 text-xs">
              {article.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#22C55E] hover:underline"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        )}

        <div className="pt-6 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/articles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFFFFF] hover:text-[#22C55E]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </Link>
          <div className="flex flex-wrap gap-3 text-xs">
            <Link to="/news" className="text-[#22C55E] font-medium hover:underline">
              Live News
            </Link>
            <Link to="/markets" className="text-[#22C55E] font-medium hover:underline">
              Live Markets
            </Link>
            <Link to="/weather" className="text-[#22C55E] font-medium hover:underline">
              Global Weather
            </Link>
            <Link to="/sports" className="text-[#22C55E] font-medium hover:underline">
              Cricket &amp; Sports
            </Link>
            <Link to="/tools" className="text-[#22C55E] font-medium hover:underline">
              Daily Life Tools
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-zinc-800">
          <h2 className="font-serif text-2xl font-bold text-[#3B82F6] mb-6">Related Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((rel) => (
              <ArticleCard key={rel.slug} article={rel} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
