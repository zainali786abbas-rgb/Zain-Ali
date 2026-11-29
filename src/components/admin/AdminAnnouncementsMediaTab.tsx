import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Check,
  Edit3,
  Image as ImageIcon,
  Megaphone,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AnnouncementTargetSection,
  ScopedAnnouncementItem,
} from '../../context/SiteConfigContext';
import { formatTimestamp } from '../../utils/formatters';
import { formatBytes, type MediaAssetItem } from './adminTypes';

interface AdminAnnouncementsMediaTabProps {
  mode: 'announcements' | 'media';
  announcements: ScopedAnnouncementItem[];
  mediaAssets: MediaAssetItem[];
  onApiCall: (url: string, options: RequestInit, successMsg?: string) => Promise<boolean>;
}

const TARGET_SECTIONS: Array<{ id: AnnouncementTargetSection; label: string }> = [
  { id: 'homepage', label: 'Homepage Only' },
  { id: 'markets', label: 'Markets Hub Only' },
  { id: 'news', label: 'News Center Only' },
  { id: 'weather', label: 'Weather Hub Only' },
  { id: 'sports', label: 'Sports Center Only' },
  { id: 'jobs', label: 'Jobs Portal Only' },
  { id: 'articles', label: 'Articles Hub Only' },
  { id: 'global', label: 'Global Site-Wide Bar' },
];

const MEDIA_CATEGORIES: MediaAssetItem['category'][] = [
  'Banner',
  'Market Poster',
  'News Image',
  'Promotional',
  'Article Cover',
  'General',
];

export function AdminAnnouncementsMediaTab({
  mode,
  announcements,
  mediaAssets,
  onApiCall,
}: AdminAnnouncementsMediaTabProps) {
  // Announcements state
  const [sectionFilter, setSectionFilter] = useState<'all' | AnnouncementTargetSection>('all');
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annTarget, setAnnTarget] = useState<AnnouncementTargetSection>('homepage');
  const [annTone, setAnnTone] = useState<'emerald' | 'info' | 'warning'>('emerald');
  const [annLinkLabel, setAnnLinkLabel] = useState('');
  const [annLinkUrl, setAnnLinkUrl] = useState('');
  const [annStartsAt, setAnnStartsAt] = useState('');
  const [annExpiresAt, setAnnExpiresAt] = useState('');
  const [annActive, setAnnActive] = useState(true);

  // Media state
  const [mediaFilter, setMediaFilter] = useState<'all' | MediaAssetItem['category']>('all');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaAlt, setMediaAlt] = useState('');
  const [mediaCategory, setMediaCategory] = useState<MediaAssetItem['category']>('Banner');
  const [mediaDataUrl, setMediaDataUrl] = useState('');
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const resetAnnForm = () => {
    setEditingAnnId(null);
    setAnnTitle('');
    setAnnMessage('');
    setAnnTarget('homepage');
    setAnnTone('emerald');
    setAnnLinkLabel('');
    setAnnLinkUrl('');
    setAnnStartsAt('');
    setAnnExpiresAt('');
    setAnnActive(true);
  };

  const loadAnnForEdit = (item: ScopedAnnouncementItem) => {
    setEditingAnnId(item.id);
    setAnnTitle(item.title);
    setAnnMessage(item.message);
    setAnnTarget(item.targetSection);
    setAnnTone(item.tone);
    setAnnLinkLabel(item.linkLabel);
    setAnnLinkUrl(item.linkUrl);
    setAnnStartsAt(item.startsAt ? item.startsAt.slice(0, 16) : '');
    setAnnExpiresAt(item.expiresAt ? item.expiresAt.slice(0, 16) : '');
    setAnnActive(item.active);
  };

  const submitAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      title: annTitle.trim(),
      message: annMessage.trim(),
      targetSection: annTarget,
      tone: annTone,
      linkLabel: annLinkLabel.trim(),
      linkUrl: annLinkUrl.trim(),
      startsAt: annStartsAt ? new Date(annStartsAt).toISOString() : null,
      expiresAt: annExpiresAt ? new Date(annExpiresAt).toISOString() : null,
      active: annActive,
    };
    const ok = editingAnnId
      ? await onApiCall(
          `/api/admin/announcements/${encodeURIComponent(editingAnnId)}`,
          { method: 'PATCH', body: JSON.stringify(payload) },
          'Scoped announcement updated.',
        )
      : await onApiCall(
          '/api/admin/announcements',
          { method: 'POST', body: JSON.stringify(payload) },
          'Scoped announcement published.',
        );
    setBusy(false);
    if (ok) resetAnnForm();
  };

  const handleFileRead = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFileError('Only PNG, JPEG, or WebP images are permitted.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setFileError('Maximum file size is 3 MB.');
      return;
    }
    if (!mediaTitle) setMediaTitle(file.name.replace(/\.[^.]+$/, ''));
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setMediaDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitMedia = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingMediaId && !mediaDataUrl) {
      setFileError('Select an image file to upload.');
      return;
    }
    setBusy(true);
    const payload: Record<string, string> = {
      title: mediaTitle.trim() || 'Uploaded Asset',
      altText: mediaAlt.trim(),
      category: mediaCategory,
    };
    if (mediaDataUrl) payload.dataUrl = mediaDataUrl;

    const ok = editingMediaId
      ? await onApiCall(
          `/api/admin/media/${encodeURIComponent(editingMediaId)}`,
          { method: 'PATCH', body: JSON.stringify(payload) },
          'Media asset updated.',
        )
      : await onApiCall(
          '/api/admin/media/upload',
          { method: 'POST', body: JSON.stringify(payload) },
          'Media uploaded to server storage.',
        );
    setBusy(false);
    if (ok) {
      setEditingMediaId(null);
      setMediaTitle('');
      setMediaAlt('');
      setMediaDataUrl('');
    }
  };

  if (mode === 'announcements') {
    const visible = announcements.filter(
      (a) => sectionFilter === 'all' || a.targetSection === sectionFilter,
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              Section-Scoped Announcements &amp; Banners
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Target notices strictly to Homepage, Markets, News, Weather, Sports, Jobs, Articles, or Global without cross-section leakage.
            </p>
          </div>
          {editingAnnId && (
            <button
              type="button"
              onClick={resetAnnForm}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-700 text-[#FFFFFF] hover:border-[#EF4444]"
            >
              Cancel Editing
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={submitAnnouncement}
            className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3.5 text-xs"
          >
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              {editingAnnId ? <Edit3 className="w-4 h-4 text-[#22C55E]" /> : <Plus className="w-4 h-4 text-[#22C55E]" />}
              <span>{editingAnnId ? 'Edit Scoped Notice' : 'Create Scoped Notice'}</span>
            </h3>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Banner Title *</label>
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="e.g. Markets Holiday Notice"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Message *</label>
              <textarea
                rows={2}
                required
                value={annMessage}
                onChange={(e) => setAnnMessage(e.target.value)}
                placeholder="Clear notice shown inside the target section..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Target Section</label>
                <select
                  value={annTarget}
                  onChange={(e) => setAnnTarget(e.target.value as AnnouncementTargetSection)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                >
                  {TARGET_SECTIONS.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Visual Tone</label>
                <select
                  value={annTone}
                  onChange={(e) => setAnnTone(e.target.value as 'emerald' | 'info' | 'warning')}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                >
                  <option value="emerald">Green (Feature / Update)</option>
                  <option value="info">Blue (Informational)</option>
                  <option value="warning">Red (Important Alert)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Optional Link Label</label>
                <input
                  type="text"
                  value={annLinkLabel}
                  onChange={(e) => setAnnLinkLabel(e.target.value)}
                  placeholder="Read Details"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Optional Link URL</label>
                <input
                  type="text"
                  value={annLinkUrl}
                  onChange={(e) => setAnnLinkUrl(e.target.value)}
                  placeholder="/markets"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Start At (Optional)</label>
                <input
                  type="datetime-local"
                  value={annStartsAt}
                  onChange={(e) => setAnnStartsAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Expires At (Optional)</label>
                <input
                  type="datetime-local"
                  value={annExpiresAt}
                  onChange={(e) => setAnnExpiresAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[#FFFFFF] cursor-pointer">
              <input
                type="checkbox"
                checked={annActive}
                onChange={(e) => setAnnActive(e.target.checked)}
                className="accent-[#22C55E]"
              />
              <span>Active (visible inside {annTarget})</span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
            >
              <Megaphone className="w-4 h-4" />
              <span>{busy ? 'Saving...' : editingAnnId ? 'Update Announcement' : 'Create Announcement'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#3B82F6]">
                Scoped Announcements ({visible.length})
              </h3>
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value as 'all' | AnnouncementTargetSection)}
                aria-label="Filter announcements by target section"
                className="px-3 py-1.5 text-xs rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
              >
                <option value="all">All Sections</option>
                {TARGET_SECTIONS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>

            {visible.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#FFFFFF] border border-dashed border-zinc-800 rounded-lg">
                No scoped announcements configured yet.
              </div>
            ) : (
              <div className="divide-y divide-zinc-800 max-h-[540px] overflow-y-auto">
                {visible.map((a) => (
                  <div key={a.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={a.active ? 'font-semibold text-[#22C55E]' : 'text-[#FFFFFF]/70'}>
                          {a.active ? 'Active' : 'Paused'}
                        </span>
                        <span className="text-[#FFFFFF]">·</span>
                        <span className="font-semibold text-[#3B82F6] uppercase">{a.targetSection}</span>
                        <span className="text-[#FFFFFF]">·</span>
                        <span className="text-[#FFFFFF] capitalize">{a.tone}</span>
                      </div>
                      <div className={`text-sm font-semibold ${a.tone === 'warning' ? 'text-[#EF4444]' : 'text-[#3B82F6]'}`}>{a.title}</div>
                      <div className="text-[#FFFFFF]">{a.message}</div>
                      {a.expiresAt && (
                        <div className="text-[11px] font-mono text-[#FFFFFF] tabular-nums">
                          Expires {formatTimestamp(a.expiresAt)}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => loadAnnForEdit(a)}
                        className="px-2 py-1 rounded-md border border-zinc-700 text-[#FFFFFF] hover:border-[#3B82F6]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void onApiCall(
                            `/api/admin/announcements/${encodeURIComponent(a.id)}`,
                            { method: 'PATCH', body: JSON.stringify({ active: !a.active }) },
                            a.active ? 'Announcement paused.' : 'Announcement activated.',
                          )
                        }
                        className="px-2 py-1 rounded-md border border-zinc-700 text-[#22C55E] hover:border-[#22C55E]"
                      >
                        {a.active ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void onApiCall(
                            `/api/admin/announcements/${encodeURIComponent(a.id)}`,
                            { method: 'DELETE' },
                            'Announcement deleted.',
                          )
                        }
                        className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                        title="Delete"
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

  // MEDIA LIBRARY MODE
  const visibleMedia = mediaAssets.filter((m) => mediaFilter === 'all' || m.category === mediaFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            Media &amp; Poster Asset Library
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Upload PNG, JPEG, or WebP images (validated up to 3 MB), organize posters &amp; banners, replace files, or copy URLs.
          </p>
        </div>
        {editingMediaId && (
          <button
            type="button"
            onClick={() => {
              setEditingMediaId(null);
              setMediaTitle('');
              setMediaAlt('');
              setMediaDataUrl('');
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-700 text-[#FFFFFF] hover:border-[#EF4444]"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={submitMedia}
          className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3.5 text-xs"
        >
          <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#22C55E]" />
            <span>{editingMediaId ? 'Update / Replace Asset' : 'Upload New Image'}</span>
          </h3>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">
              {editingMediaId ? 'Replace Image File (Optional)' : 'Image File (PNG / JPEG / WebP, max 3 MB) *'}
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileRead}
              className="w-full text-xs text-[#FFFFFF] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#15803D] file:text-[#FFFFFF] hover:file:bg-[#166534]"
            />
          </div>

          {mediaDataUrl && (
            <div className="aspect-[16/9] rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950">
              <img src={mediaDataUrl} alt="Upload preview" className="w-full h-full object-cover" />
            </div>
          )}

          {fileError && (
            <div className="rounded-lg bg-zinc-950 border border-[#EF4444]/50 px-3 py-2 text-[#EF4444]">
              {fileError}
            </div>
          )}

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Asset Title *</label>
            <input
              type="text"
              required
              value={mediaTitle}
              onChange={(e) => setMediaTitle(e.target.value)}
              placeholder="e.g. Gold Market Poster"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Alt Text</label>
            <input
              type="text"
              value={mediaAlt}
              onChange={(e) => setMediaAlt(e.target.value)}
              placeholder="Accessible image description"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Category</label>
            <select
              value={mediaCategory}
              onChange={(e) => setMediaCategory(e.target.value as MediaAssetItem['category'])}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            >
              {MEDIA_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{busy ? 'Uploading...' : editingMediaId ? 'Save Changes' : 'Upload to Library'}</span>
          </button>
        </form>

        <div className="lg:col-span-8 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#22C55E]" />
              <span>Uploaded Assets ({visibleMedia.length})</span>
            </h3>
            <select
              value={mediaFilter}
              onChange={(e) => setMediaFilter(e.target.value as 'all' | MediaAssetItem['category'])}
              aria-label="Filter media assets"
              className="px-3 py-1.5 text-xs rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            >
              <option value="all">All Categories</option>
              {MEDIA_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {visibleMedia.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#FFFFFF] border border-dashed border-zinc-800 rounded-lg">
              No uploaded assets in this category yet. Upload posters or article covers on the left to use them across the site.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleMedia.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-zinc-800 overflow-hidden bg-zinc-950 flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] bg-zinc-900 overflow-hidden">
                      <img src={m.url} alt={m.altText || m.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3 space-y-1 text-xs">
                      <div className="text-[#22C55E] font-semibold">{m.category}</div>
                      <div className="font-semibold text-[#3B82F6] truncate">{m.title}</div>
                      <div className="font-mono text-[11px] text-[#FFFFFF] truncate">{m.url}</div>
                      <div className="font-mono text-[11px] text-[#FFFFFF] tabular-nums">
                        {formatBytes(m.bytes)} · {m.mimeType.replace('image/', '').toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <div className="px-3 py-2 border-t border-zinc-800 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMediaId(m.id);
                        setMediaTitle(m.title);
                        setMediaAlt(m.altText);
                        setMediaCategory(m.category);
                        setMediaDataUrl('');
                      }}
                      className="text-[#FFFFFF] hover:text-[#22C55E] font-medium"
                    >
                      Edit / Replace
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/media/${encodeURIComponent(m.id)}`,
                          { method: 'DELETE' },
                          'Media asset deleted.',
                        )
                      }
                      className="text-[#EF4444] hover:underline font-medium"
                    >
                      Delete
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
