import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { GuideCardItem } from '../../types';
import { EASE_OUT_EXPO } from '../MotionPrimitives';

interface GuideCardProps {
  guide: GuideCardItem;
}

export function GuideCard({ guide }: GuideCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
      className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/50 transition-colors p-6 flex flex-col justify-between"
    >
      <div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#FFFFFF] mb-2">
          <span className="font-bold text-[#3B82F6]">{guide.subcategory}</span>
          {guide.badgeLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#FFFFFF] font-medium">{guide.badgeLabel}</span>
            </>
          )}
          {guide.lastVerified && (
            <>
              <span aria-hidden="true">·</span>
              <span>Verified {guide.lastVerified}</span>
            </>
          )}
        </div>

        <h3 className="text-lg font-bold text-[#3B82F6] mb-2">{guide.title}</h3>
        <p className="text-sm text-[#FFFFFF] leading-relaxed mb-4">{guide.summary}</p>

        <div className="space-y-1.5 border-t border-zinc-800 pt-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">Key Facts</div>
          <ul className="space-y-1.5 text-sm text-[#FFFFFF]">
            {guide.keyFacts.map((fact, idx) => (
              <li key={idx} className="leading-snug flex items-start gap-2">
                <span className="text-[#22C55E] font-bold mt-0.5">•</span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>

        <AnimatePresence initial={false}>
          {expanded && guide.details.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className="mt-4 pt-3 border-t border-zinc-800 space-y-2 text-sm text-[#FFFFFF] leading-relaxed"
            >
              {guide.details.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-5 pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFFFFF] hover:text-[#22C55E] transition-colors"
        >
          <span>{expanded ? 'Hide Details' : 'View Details'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {guide.officialUrl && guide.officialSource && (
          <a
            href={guide.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline"
          >
            <span>{guide.officialSource}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </motion.article>
  );
}
