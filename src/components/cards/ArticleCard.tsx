import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { ArticleItem } from '../../types';
import { formatShortDate } from '../../utils/formatters';
import { ImageWithFallback } from '../ImageWithFallback';
import { EASE_OUT_EXPO } from '../MotionPrimitives';

interface ArticleCardProps {
  article: ArticleItem;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
      className="group flex flex-col rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-[#22C55E]/60 transition-colors"
    >
      <Link to={`/articles/${article.slug}`} className="block aspect-[4/3] overflow-hidden bg-zinc-950">
        <ImageWithFallback
          src={article.image}
          alt={article.imageAlt}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
        />
      </Link>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#FFFFFF] mb-2">
          <span className="font-bold text-[#3B82F6]">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span>{formatShortDate(article.updatedAt)}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readingTime}</span>
        </div>
        <h3 className="text-lg font-bold text-[#3B82F6] leading-snug mb-2 group-hover:text-[#22C55E] transition-colors">
          <Link to={`/articles/${article.slug}`}>{article.title}</Link>
        </h3>
        <p className="text-sm text-[#FFFFFF] leading-relaxed line-clamp-3 mb-4 flex-1">
          {article.summary}
        </p>
        <Link
          to={`/articles/${article.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22C55E] hover:text-[#3B82F6] transition-colors"
        >
          <span>Read More</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-150" aria-hidden="true" />
        </Link>
      </div>
    </motion.article>
  );
}
