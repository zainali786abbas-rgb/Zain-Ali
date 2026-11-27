import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { GuideCardItem } from '../../types';

interface GuideCardProps {
  guide: GuideCardItem;
}

export function GuideCard({ guide }: GuideCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 mb-2">
          <span className="font-semibold text-emerald-400">{guide.subcategory}</span>
          {guide.badgeLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-zinc-200 font-medium">{guide.badgeLabel}</span>
            </>
          )}
          {guide.lastVerified && (
            <>
              <span aria-hidden="true">·</span>
              <span>Verified {guide.lastVerified}</span>
            </>
          )}
        </div>

        <h3 className="text-lg font-semibold text-white mb-2">{guide.title}</h3>
        <p className="text-sm text-zinc-300 leading-relaxed mb-4">{guide.summary}</p>

        <div className="space-y-1.5 border-t border-zinc-800 pt-3">
          <div className="text-xs font-semibold text-zinc-300">Key Facts</div>
          <ul className="space-y-1.5 text-sm text-zinc-200">
            {guide.keyFacts.map((fact, idx) => (
              <li key={idx} className="leading-snug flex items-start gap-2">
                <span className="text-emerald-400 font-semibold mt-0.5">•</span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>

        {expanded && guide.details.length > 0 && (
          <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2 text-sm text-zinc-300 leading-relaxed">
            {guide.details.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-emerald-400 transition-colors"
        >
          <span>{expanded ? 'Hide Details' : 'View Details'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {guide.officialUrl && guide.officialSource && (
          <a
            href={guide.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline"
          >
            <span>{guide.officialSource}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
