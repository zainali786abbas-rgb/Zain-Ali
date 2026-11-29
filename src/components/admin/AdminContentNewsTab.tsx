import { FormEvent, useState } from 'react';
import {
  Check,
  Edit3,
  Newspaper,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import type { CmsArticleItem, PublicCustomBulletin } from '../../context/SiteConfigContext';
import { formatTimestamp } from '../../utils/formatters';
import type { MediaAssetItem } from './adminTypes';

interface AdminContentNewsTabProps {
  mode: 'content' | 'news';
  articles: CmsArticleItem[];
  bulletins: PublicCustomBulletin[];
  mediaAssets: MediaAssetItem[];
  onApiCall: (url: string, options: RequestInit, successMsg?: string) => Promise<boolean>;
}

const ARTICLE_CATEGORIES = ['Economy & Markets', 'Technology & AI', 'Sports & Cricket', 'Careers & Education', 'Global Affairs', 'Health & Lifestyle'];
const NEWS_CATEGORIES = ['Breaking', 'Pakistan', 'World', 'Business', 'Technology', 'AI', 'Sports', 'Energy', 'Markets'];

export function AdminContentNewsTab({
  mode,
  articles,
  bulletins,
  mediaAssets,
  onApiCall,
}: AdminContentNewsTabProps) {
  // Content (CMS Articles) state
  const [articleFilter, setArticleFilter] = useState<'all' | 'published' | 'draft' | 'scheduled' | 'trash'>('all');
  const [articleSearch, setArticleSearch] = useState('');
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState(ARTICLE_CATEGORIES[0]);
  const [artSummary, setArtSummary] = useState('');
  const [artTags, setArtTags] = useState('');
  const [artAuthor, setArtAuthor] = useState('ZI Editorial Desk');
  const [artImage, setArtImage] = useState('');
  const [artTakeaways, setArtTakeaways] = useState('');
  const [artBody, setArtBody] = useState('');
  const [artStatus, setArtStatus] = useState<'published' | 'draft' | 'scheduled'>('published');
  const [artScheduledAt, setArtScheduledAt] = useState('');
  const [artFeatured, setArtFeatured] = useState(false);

  // News Bulletins state
  const [newsSearch, setNewsSearch] = useState('');
  const [editingBulletinId, setEditingBulletinId] = useState<string | null>(null);
  const [bltTitle, setBltTitle] = useState('');
  const [bltSummary, setBltSummary] = useState('');
  const [bltCategory, setBltCategory] = useState('Breaking');
  const [bltCountry, setBltCountry] = useState('Pakistan');
  const [bltSourceName, setBltSourceName] = useState('Editorial Desk');
  const [bltUrl, setBltUrl] = useState('/news');
  const [bltImageUrl, setBltImageUrl] = useState('');
  const [bltBreaking, setBltBreaking] = useState(true);
  const [bltFeatured, setBltFeatured] = useState(false);
  const [bltShowOnHomepage, setBltShowOnHomepage] = useState(false);
  const [bltScheduledAt, setBltScheduledAt] = useState('');
  const [busy, setBusy] = useState(false);

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArtTitle('');
    setArtSummary('');
    setArtTags('');
    setArtImage('');
    setArtTakeaways('');
    setArtBody('');
    setArtStatus('published');
    setArtScheduledAt('');
    setArtFeatured(false);
  };

  const loadArticleForEdit = (a: CmsArticleItem) => {
    setEditingArticleId(a.id);
    setArtTitle(a.title);
    setArtCategory(a.category);
    setArtSummary(a.summary);
    setArtTags(a.tags.join(', '));
    setArtAuthor(a.author);
    setArtImage(a.image);
    setArtTakeaways(a.keyTakeaways.join('\n'));
    setArtBody(a.bodyParagraphs.join('\n\n'));
    setArtStatus(a.status);
    setArtScheduledAt(a.scheduledAt ? a.scheduledAt.slice(0, 16) : '');
    setArtFeatured(a.featured);
  };

  const submitArticle = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      title: artTitle.trim(),
      category: artCategory,
      summary: artSummary.trim(),
      tags: artTags.split(',').map((t) => t.trim()).filter(Boolean),
      author: artAuthor.trim() || 'ZI Editorial Desk',
      image: artImage.trim(),
      keyTakeaways: artTakeaways.split('\n').map((l) => l.trim()).filter(Boolean),
      bodyParagraphs: artBody.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
      status: artStatus,
      scheduledAt: artStatus === 'scheduled' && artScheduledAt ? new Date(artScheduledAt).toISOString() : null,
      featured: artFeatured,
    };
    const ok = editingArticleId
      ? await onApiCall(
          `/api/admin/articles/${encodeURIComponent(editingArticleId)}`,
          { method: 'PATCH', body: JSON.stringify(payload) },
          'Article updated and synced.',
        )
      : await onApiCall(
          '/api/admin/articles',
          { method: 'POST', body: JSON.stringify(payload) },
          'Article saved to Content Management.',
        );
    setBusy(false);
    if (ok) resetArticleForm();
  };

  const resetBulletinForm = () => {
    setEditingBulletinId(null);
    setBltTitle('');
    setBltSummary('');
    setBltImageUrl('');
    setBltBreaking(true);
    setBltFeatured(false);
    setBltShowOnHomepage(false);
    setBltScheduledAt('');
  };

  const loadBulletinForEdit = (b: PublicCustomBulletin) => {
    setEditingBulletinId(b.id);
    setBltTitle(b.title);
    setBltSummary(b.summary);
    setBltCategory(b.category);
    setBltCountry(b.country);
    setBltSourceName(b.sourceName || 'Editorial Desk');
    setBltUrl(b.url);
    setBltImageUrl(b.imageUrl || '');
    setBltBreaking(b.isBreaking);
    setBltFeatured(Boolean(b.featured));
    setBltShowOnHomepage(Boolean(b.showOnHomepage));
    setBltScheduledAt(b.scheduledAt ? b.scheduledAt.slice(0, 16) : '');
  };

  const submitBulletin = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      title: bltTitle.trim(),
      summary: bltSummary.trim(),
      category: bltCategory,
      country: bltCountry.trim() || 'Global',
      sourceName: bltSourceName.trim() || 'Editorial Desk',
      url: bltUrl.trim() || '/news',
      imageUrl: bltImageUrl.trim(),
      isBreaking: bltBreaking,
      featured: bltFeatured,
      showOnHomepage: bltShowOnHomepage,
      scheduledAt: bltScheduledAt ? new Date(bltScheduledAt).toISOString() : null,
    };
    const ok = editingBulletinId
      ? await onApiCall(
          `/api/admin/bulletins/${encodeURIComponent(editingBulletinId)}`,
          { method: 'PATCH', body: JSON.stringify(payload) },
          'News bulletin updated.',
        )
      : await onApiCall(
          '/api/admin/bulletins',
          { method: 'POST', body: JSON.stringify(payload) },
          'News bulletin created.',
        );
    setBusy(false);
    if (ok) resetBulletinForm();
  };

  if (mode === 'content') {
    const q = articleSearch.trim().toLowerCase();
    const visibleArticles = articles.filter((a) => {
      if (articleFilter === 'trash') {
        if (!a.deletedAt) return false;
      } else {
        if (a.deletedAt) return false;
        if (articleFilter !== 'all' && a.status !== articleFilter) return false;
      }
      if (q && !a.title.toLowerCase().includes(q) && !a.category.toLowerCase().includes(q)) return false;
      return true;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              Website Content &amp; Articles Manager
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Create, schedule, publish, feature, soft-delete, or restore long-form articles appearing across Articles &amp; Homepage.
            </p>
          </div>
          {editingArticleId && (
            <button
              type="button"
              onClick={resetArticleForm}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-700 text-[#FFFFFF] hover:border-[#EF4444]"
            >
              Cancel Editing
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Article Editor */}
          <form
            onSubmit={submitArticle}
            className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3.5 text-xs"
          >
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              {editingArticleId ? <Edit3 className="w-4 h-4 text-[#22C55E]" /> : <Plus className="w-4 h-4 text-[#22C55E]" />}
              <span>{editingArticleId ? 'Edit Article' : 'Publish / Draft New Article'}</span>
            </h3>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Article Title *</label>
              <input
                type="text"
                required
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Headline for your new guide or analysis"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Category</label>
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                >
                  {ARTICLE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Status</label>
                <select
                  value={artStatus}
                  onChange={(e) => setArtStatus(e.target.value as 'published' | 'draft' | 'scheduled')}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
            </div>

            {artStatus === 'scheduled' && (
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Publish At</label>
                <input
                  type="datetime-local"
                  value={artScheduledAt}
                  onChange={(e) => setArtScheduledAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                />
              </div>
            )}

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Summary *</label>
              <textarea
                rows={2}
                required
                value={artSummary}
                onChange={(e) => setArtSummary(e.target.value)}
                placeholder="Short editorial summary..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 resize-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Body Paragraphs (separate with blank line)</label>
              <textarea
                rows={5}
                required
                value={artBody}
                onChange={(e) => setArtBody(e.target.value)}
                placeholder="Write article body paragraphs..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={artTags}
                  onChange={(e) => setArtTags(e.target.value)}
                  placeholder="markets, gold, pakistan"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Author</label>
                <input
                  type="text"
                  value={artAuthor}
                  onChange={(e) => setArtAuthor(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Cover Image URL (or pick uploaded asset)</label>
              <input
                type="text"
                value={artImage}
                onChange={(e) => setArtImage(e.target.value)}
                placeholder="/media-uploads/... or https://..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
              {mediaAssets.length > 0 && (
                <select
                  value=""
                  onChange={(e) => e.target.value && setArtImage(e.target.value)}
                  aria-label="Pick from media library"
                  className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF]"
                >
                  <option value="">Insert from Media Library...</option>
                  {mediaAssets.map((m) => (
                    <option key={m.id} value={m.url}>{m.title} ({m.category})</option>
                  ))}
                </select>
              )}
            </div>

            <label className="inline-flex items-center gap-2 text-[#FFFFFF] cursor-pointer">
              <input
                type="checkbox"
                checked={artFeatured}
                onChange={(e) => setArtFeatured(e.target.checked)}
                className="accent-[#22C55E]"
              />
              <span>Pin as Featured Article on Homepage</span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{busy ? 'Saving...' : editingArticleId ? 'Update Article' : 'Save Article'}</span>
            </button>
          </form>

          {/* Articles Inventory Table */}
          <div className="lg:col-span-7 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'published', 'draft', 'scheduled', 'trash'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setArticleFilter(tab)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md capitalize ${
                      articleFilter === tab
                        ? 'bg-[#15803D] text-[#FFFFFF]'
                        : 'bg-zinc-950 text-[#FFFFFF] hover:text-[#22C55E]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#FFFFFF] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder="Filter articles..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
              </div>
            </div>

            {visibleArticles.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#FFFFFF] border border-dashed border-zinc-800 rounded-lg">
                No articles match this filter yet. Built-in editorial guides remain live on the website automatically.
              </div>
            ) : (
              <div className="divide-y divide-zinc-800 max-h-[580px] overflow-y-auto">
                {visibleArticles.map((art) => (
                  <div key={art.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-semibold capitalize ${
                            art.deletedAt
                              ? 'text-[#EF4444]'
                              : art.status === 'published'
                                ? 'text-[#22C55E]'
                                : 'text-[#3B82F6]'
                          }`}
                        >
                          {art.deletedAt ? 'Trashed' : art.status}
                        </span>
                        <span className="text-[#FFFFFF]">·</span>
                        <span className="text-[#3B82F6] font-semibold">{art.category}</span>
                        {art.featured && (
                          <span className="inline-flex items-center gap-0.5 text-[#22C55E] font-semibold">
                            <Star className="w-3 h-3" /> Featured
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-[#3B82F6] truncate">{art.title}</div>
                      <div className="text-[#FFFFFF] line-clamp-1">{art.summary}</div>
                      <div className="text-[11px] font-mono text-[#FFFFFF] tabular-nums">
                        Updated {formatTimestamp(art.updatedAt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {art.deletedAt ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              void onApiCall(
                                `/api/admin/articles/${encodeURIComponent(art.id)}`,
                                { method: 'PATCH', body: JSON.stringify({ restore: true }) },
                                'Article restored from trash.',
                              )
                            }
                            className="p-1.5 rounded-md border border-zinc-700 text-[#22C55E] hover:border-[#22C55E]"
                            title="Restore"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onApiCall(
                                `/api/admin/articles/${encodeURIComponent(art.id)}?permanent=true`,
                                { method: 'DELETE' },
                                'Article permanently deleted.',
                              )
                            }
                            className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                            title="Delete permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => loadArticleForEdit(art)}
                            className="px-2 py-1 rounded-md border border-zinc-700 text-[#FFFFFF] hover:border-[#3B82F6]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onApiCall(
                                `/api/admin/articles/${encodeURIComponent(art.id)}`,
                                {
                                  method: 'PATCH',
                                  body: JSON.stringify({
                                    status: art.status === 'published' ? 'draft' : 'published',
                                  }),
                                },
                                'Article publication status updated.',
                              )
                            }
                            className="px-2 py-1 rounded-md border border-zinc-700 text-[#22C55E] hover:border-[#22C55E]"
                          >
                            {art.status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onApiCall(
                                `/api/admin/articles/${encodeURIComponent(art.id)}`,
                                { method: 'DELETE' },
                                'Article moved to trash.',
                              )
                            }
                            className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                            title="Move to trash"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // NEWS MANAGEMENT MODE
  const nq = newsSearch.trim().toLowerCase();
  const visibleBulletins = bulletins.filter(
    (b) => !nq || b.title.toLowerCase().includes(nq) || b.category.toLowerCase().includes(nq),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#EF4444]">
            News Bulletins &amp; Editorial Feed Control
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Publish verified dispatches, upload thumbnails, control breaking/featured flags, and decide separately whether a story appears on Homepage vs /news feed.
          </p>
        </div>
        {editingBulletinId && (
          <button
            type="button"
            onClick={resetBulletinForm}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-700 text-[#FFFFFF] hover:border-[#EF4444]"
          >
            Cancel Editing
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={submitBulletin}
          className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3.5 text-xs"
        >
          <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-[#EF4444]" />
            <span>{editingBulletinId ? 'Edit News Bulletin' : 'Publish News Bulletin'}</span>
          </h3>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Headline *</label>
            <input
              type="text"
              required
              value={bltTitle}
              onChange={(e) => setBltTitle(e.target.value)}
              placeholder="Concise, factual news headline"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Description / Summary *</label>
            <textarea
              rows={3}
              required
              value={bltSummary}
              onChange={(e) => setBltSummary(e.target.value)}
              placeholder="Verified summary and source attribution..."
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Category</label>
              <select
                value={bltCategory}
                onChange={(e) => setBltCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
              >
                {NEWS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Country / Region</label>
              <input
                type="text"
                value={bltCountry}
                onChange={(e) => setBltCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Source Attribution</label>
              <input
                type="text"
                value={bltSourceName}
                onChange={(e) => setBltSourceName(e.target.value)}
                placeholder="e.g. Official Press Release"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Source / Route Link</label>
              <input
                type="text"
                value={bltUrl}
                onChange={(e) => setBltUrl(e.target.value)}
                placeholder="/news or https://..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">News Image URL (or pick asset)</label>
            <input
              type="text"
              value={bltImageUrl}
              onChange={(e) => setBltImageUrl(e.target.value)}
              placeholder="/media-uploads/... or https://..."
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
            {mediaAssets.length > 0 && (
              <select
                value=""
                onChange={(e) => e.target.value && setBltImageUrl(e.target.value)}
                aria-label="Pick news image from media library"
                className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF]"
              >
                <option value="">Insert from Media Library...</option>
                {mediaAssets.map((m) => (
                  <option key={m.id} value={m.url}>{m.title}</option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Optional Schedule Date/Time</label>
            <input
              type="datetime-local"
              value={bltScheduledAt}
              onChange={(e) => setBltScheduledAt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            />
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 text-[#EF4444] font-medium cursor-pointer">
              <input type="checkbox" checked={bltBreaking} onChange={(e) => setBltBreaking(e.target.checked)} className="accent-[#EF4444]" />
              <span>Flag as Breaking News</span>
            </label>
            <label className="flex items-center gap-2 text-[#FFFFFF] cursor-pointer">
              <input type="checkbox" checked={bltFeatured} onChange={(e) => setBltFeatured(e.target.checked)} className="accent-[#22C55E]" />
              <span>Featured in News Hub</span>
            </label>
            <label className="flex items-center gap-2 text-[#22C55E] font-medium cursor-pointer">
              <input type="checkbox" checked={bltShowOnHomepage} onChange={(e) => setBltShowOnHomepage(e.target.checked)} className="accent-[#22C55E]" />
              <span>Also display on Homepage (off = News section only)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{busy ? 'Saving...' : editingBulletinId ? 'Update Bulletin' : 'Publish Bulletin'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#3B82F6]">
              Custom Bulletins ({visibleBulletins.length})
            </h3>
            <input
              type="search"
              value={newsSearch}
              onChange={(e) => setNewsSearch(e.target.value)}
              placeholder="Search bulletins..."
              className="px-3 py-1.5 text-xs rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
          </div>

          {visibleBulletins.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#FFFFFF] border border-dashed border-zinc-800 rounded-lg">
              No custom bulletins published yet. External RSS news continues updating automatically.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800 max-h-[580px] overflow-y-auto">
              {visibleBulletins.map((b) => (
                <div key={b.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={b.active ? 'font-semibold text-[#22C55E]' : 'text-[#FFFFFF]/70'}>
                        {b.active ? 'Active' : 'Hidden'}
                      </span>
                      <span className="text-[#FFFFFF]">·</span>
                      <span className="text-[#3B82F6] font-semibold">{b.category}</span>
                      {b.isBreaking && <span className="text-[#EF4444] font-semibold">Breaking</span>}
                      {b.showOnHomepage ? (
                        <span className="text-[#22C55E] font-medium">Homepage + News</span>
                      ) : (
                        <span className="text-[#FFFFFF]">News Page Only</span>
                      )}
                    </div>
                    <div className={`text-sm font-semibold ${b.isBreaking ? 'text-[#EF4444]' : 'text-[#3B82F6]'}`}>{b.title}</div>
                    <div className="text-[#FFFFFF] line-clamp-2">{b.summary}</div>
                    <div className="text-[11px] font-mono text-[#FFFFFF] tabular-nums">
                      {b.sourceName || 'Editorial'} · {formatTimestamp(b.publishedAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadBulletinForEdit(b)}
                      className="px-2 py-1 rounded-md border border-zinc-700 text-[#FFFFFF] hover:border-[#3B82F6]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/bulletins/${encodeURIComponent(b.id)}`,
                          { method: 'PATCH', body: JSON.stringify({ active: !b.active }) },
                          b.active ? 'Bulletin unpublished.' : 'Bulletin published live.',
                        )
                      }
                      className="px-2 py-1 rounded-md border border-zinc-700 text-[#22C55E] hover:border-[#22C55E]"
                    >
                      {b.active ? 'Hide' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/bulletins/${encodeURIComponent(b.id)}`,
                          { method: 'DELETE' },
                          'Bulletin deleted.',
                        )
                      }
                      className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                      title="Delete bulletin"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
