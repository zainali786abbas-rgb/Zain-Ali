import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, ExternalLink, Share2 } from 'lucide-react';
import { ArticleCard } from '../components/cards/ArticleCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoHead } from '../components/SeoHead';
import { ARTICLES } from '../data/articles';
import { formatShortDate } from '../utils/formatters';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = ARTICLES.find((a) => a.slug === slug);
  const [copied, setCopied] = useState(false);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-white">Article Not Found</h1>
        <p className="text-sm text-zinc-400">
          The requested article could not be located in our Knowledge Hub.
        </p>
        <Link
          to="/articles"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-zinc-950 bg-emerald-400 rounded-lg"
        >
          Browse All Articles
        </Link>
      </div>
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
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400">
          <Link to="/" className="hover:text-emerald-400">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/articles" className="hover:text-emerald-400">
            Articles
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200 truncate">{article.category}</span>
        </nav>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400">
            <span className="font-semibold text-emerald-400">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>By {article.author ?? 'Daily Life Helper Editorial Desk'}</span>
            <span aria-hidden="true">·</span>
            <span>Published {formatShortDate(article.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {formatShortDate(article.updatedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readingTime}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">{article.summary}</p>

          {article.isEditorialProfile && (
            <div className="rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-2.5 text-xs text-amber-300">
              Editorial Profile Attribution: This is an original analytical profile written by our editorial desk, not a direct celebrity interview.
            </div>
          )}

          {/* Share Options */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="inline-flex items-center gap-1 text-zinc-400 mr-1">
              <Share2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Share:
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-zinc-200"
            >
              <Copy className="w-3 h-3" aria-hidden="true" />
              <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
            </button>
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${article.title} — ${currentUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-zinc-200"
            >
              WhatsApp
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(currentUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-zinc-200"
            >
              X / Twitter
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-zinc-200"
            >
              LinkedIn
            </a>
          </div>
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
          <h2 className="text-base font-bold text-emerald-400">Key Highlights at a Glance</h2>
          <ul className="space-y-2.5">
            {article.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-200 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-8 max-w-prose">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-serif text-2xl font-bold text-white">{section.heading}</h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-base text-zinc-300 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {article.sources && article.sources.length > 0 && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-white">Verified Reference Sources</h2>
            <div className="flex flex-wrap gap-4 text-xs">
              {article.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:underline"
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
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-emerald-400"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </Link>
          <div className="flex flex-wrap gap-3 text-xs">
            <Link to="/news" className="text-emerald-400 font-medium hover:underline">
              Live News
            </Link>
            <Link to="/markets" className="text-emerald-400 font-medium hover:underline">
              Live Markets
            </Link>
            <Link to="/weather" className="text-emerald-400 font-medium hover:underline">
              Global Weather
            </Link>
            <Link to="/sports" className="text-emerald-400 font-medium hover:underline">
              Cricket &amp; Sports
            </Link>
            <Link to="/tools" className="text-emerald-400 font-medium hover:underline">
              Daily Life Tools
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-zinc-800">
          <h2 className="font-serif text-2xl font-bold text-white mb-6">Related Articles</h2>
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
