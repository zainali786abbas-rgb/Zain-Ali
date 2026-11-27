import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ArticleItem } from '../../types';
import { formatShortDate } from '../../utils/formatters';
import { ImageWithFallback } from '../ImageWithFallback';

interface ArticleCardProps {
  article: ArticleItem;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article className="group flex flex-col rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-emerald-500/60 transition-colors">
      <Link to={`/articles/${article.slug}`} className="block aspect-[4/3] overflow-hidden bg-zinc-950">
        <ImageWithFallback
          src={article.image}
          alt={article.imageAlt}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
        />
      </Link>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 mb-2">
          <span className="font-semibold text-emerald-400">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span>{formatShortDate(article.updatedAt)}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readingTime}</span>
        </div>
        <h3 className="text-lg font-semibold text-white leading-snug mb-2 group-hover:text-emerald-400 transition-colors">
          <Link to={`/articles/${article.slug}`}>{article.title}</Link>
        </h3>
        <p className="text-sm text-zinc-300 leading-relaxed line-clamp-3 mb-4 flex-1">
          {article.summary}
        </p>
        <Link
          to={`/articles/${article.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <span>Read More</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
