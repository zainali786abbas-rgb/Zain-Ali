import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { formatTimestamp } from '../../utils/formatters';
import type { AutomationDashboardData } from './adminTypes';
import type { VerificationStatus } from '../../types';

interface AdminAutomationTabProps {
  authToken: string;
  onToast: (ok: boolean, text: string) => void;
}

type SubView = 'jobs' | 'verification' | 'sources' | 'policies' | 'anomalies' | 'logs';

export function AdminAutomationTab({ authToken, onToast }: AdminAutomationTabProps) {
  const [subView, setSubView] = useState<SubView>('jobs');
  const [data, setData] = useState<AutomationDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningJobId, setRunningJobId] = useState<string | null>(null);
  const [queueFilter, setQueueFilter] = useState<'all' | 'held_for_review' | 'UNCONFIRMED' | 'VERIFIED' | 'OFFICIAL SOURCE' | 'CORRECTED'>('all');

  // Add source form
  const [srcName, setSrcName] = useState('');
  const [srcUrl, setSrcUrl] = useState('');
  const [srcCat, setSrcCat] = useState('World');
  const [srcCountry, setSrcCountry] = useState('International');
  const [srcOfficial, setSrcOfficial] = useState(false);

  // Moderation note per story
  const [noteById, setNoteById] = useState<Record<string, string>>({});

  const loadAutomation = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/automation', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const json = (await res.json()) as { ok?: boolean; automation?: AutomationDashboardData; error?: string };
      if (res.ok && json.ok && json.automation) {
        setData(json.automation);
      } else {
        onToast(false, json.error || 'Could not load automation status.');
      }
    } catch {
      onToast(false, 'Network error loading automation engine.');
    } finally {
      setLoading(false);
    }
  }, [authToken, onToast]);

  useEffect(() => {
    void loadAutomation();
  }, [loadAutomation]);

  const callEndpoint = async (url: string, options: RequestInit, successMsg: string) => {
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${authToken}`,
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        },
      });
      const json = (await res.json()) as { ok?: boolean; automation?: AutomationDashboardData; error?: string; result?: { summary?: string } };
      if (!res.ok || !json.ok) {
        onToast(false, json.error || json.result?.summary || 'Automation request failed.');
        return false;
      }
      if (json.automation) setData(json.automation);
      else await loadAutomation();
      onToast(true, json.result?.summary || successMsg);
      return true;
    } catch {
      onToast(false, 'Network error executing automation control.');
      return false;
    }
  };

  const handleRunJob = async (jobId: string) => {
    setRunningJobId(jobId);
    await callEndpoint(`/api/admin/automation/jobs/${encodeURIComponent(jobId)}/run`, { method: 'POST' }, 'Job executed.');
    setRunningJobId(null);
  };

  const handleAddSource = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await callEndpoint(
      '/api/admin/automation/sources',
      {
        method: 'POST',
        body: JSON.stringify({
          name: srcName,
          url: srcUrl,
          defaultCategory: srcCat,
          defaultCountry: srcCountry,
          isOfficialAgency: srcOfficial,
          approveImmediately: false,
        }),
      },
      'New source added to Pending Review queue.',
    );
    if (ok) {
      setSrcName('');
      setSrcUrl('');
      setSrcOfficial(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 text-xs text-[#EF4444]">
        Automation dashboard data unavailable. Try refreshing.
      </div>
    );
  }

  const filteredQueue = data.verificationQueue.filter((item) => {
    if (queueFilter === 'all') return true;
    if (queueFilter === 'held_for_review') return item.publishState === 'held_for_review';
    return item.verificationStatus === queueFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            Self-Managing Automation, Archive &amp; News Verification Center
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Persistent background scheduler, multi-domain corroboration anti-fake engine, approved sources governance, and anomaly monitor.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAutomation()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:border-[#22C55E] text-xs font-semibold text-[#FFFFFF]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh State</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-3.5">
          <div className="text-[#3B82F6] font-semibold">Archived News</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF] mt-1">{data.stats.totalArchivedNews}</div>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-3.5">
          <div className="text-[#3B82F6] font-semibold">Verified / Official</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E] mt-1">{data.stats.verifiedCount}</div>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-3.5">
          <div className="text-[#3B82F6] font-semibold">Held for Review</div>
          <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${data.stats.heldForReviewCount > 0 ? 'text-[#EF4444]' : 'text-[#FFFFFF]'}`}>
            {data.stats.heldForReviewCount}
          </div>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-3.5">
          <div className="text-[#3B82F6] font-semibold">Market Archive</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E] mt-1">{data.stats.totalMarketSnapshots}</div>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-3.5">
          <div className="text-[#3B82F6] font-semibold">Approved Sources</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF] mt-1">{data.stats.approvedSourcesCount}</div>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-3.5">
          <div className="text-[#3B82F6] font-semibold">Open Anomalies</div>
          <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${data.stats.openAnomaliesCount > 0 ? 'text-[#EF4444]' : 'text-[#22C55E]'}`}>
            {data.stats.openAnomaliesCount}
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['jobs', `Background Jobs (${data.jobs.length})`, Clock],
            ['verification', `Verification Queue (${data.verificationQueue.length})`, ShieldCheck],
            ['sources', `Sources & Discovery (${data.sources.length})`, Plus],
            ['policies', 'Auto-Publish Policies', Sliders],
            ['anomalies', `Anomalies & Ideas (${data.stats.openAnomaliesCount + data.stats.pendingSuggestionsCount})`, AlertTriangle],
            ['logs', `Execution Logs (${data.jobLogs.length})`, CheckCircle2],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubView(id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              subView === id
                ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                : 'bg-zinc-900 border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {subView === 'jobs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {data.jobs.map((job) => (
            <div key={job.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#3B82F6]">{job.name}</div>
                  <p className="text-[#FFFFFF] mt-0.5 leading-relaxed">{job.description}</p>
                </div>
                <span
                  className={`font-mono uppercase font-bold shrink-0 ${
                    job.status === 'error'
                      ? 'text-[#EF4444]'
                      : job.enabled
                        ? 'text-[#22C55E]'
                        : 'text-[#FFFFFF]'
                  }`}
                >
                  {runningJobId === job.id ? 'running' : job.status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-zinc-800 font-mono text-[11px] text-[#FFFFFF]">
                <div>
                  <div className="text-[#3B82F6]">Interval</div>
                  <div>{job.intervalMinutes} min</div>
                </div>
                <div>
                  <div className="text-[#3B82F6]">Runs / Fails</div>
                  <div>{job.runCount} / {job.consecutiveFailures}</div>
                </div>
                <div>
                  <div className="text-[#3B82F6]">Last Run</div>
                  <div>{job.lastRunAt ? formatTimestamp(job.lastRunAt) : '—'}</div>
                </div>
                <div>
                  <div className="text-[#3B82F6]">Next Scheduled</div>
                  <div>{job.nextRunAt ? formatTimestamp(job.nextRunAt) : '—'}</div>
                </div>
              </div>

              {job.lastSummary && (
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF]">
                  {job.lastSummary}
                </div>
              )}
              {job.lastError && (
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-[#EF4444]/40 text-[#EF4444]">
                  Last Error: {job.lastError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={runningJobId === job.id}
                    onClick={() => void handleRunJob(job.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] font-semibold disabled:opacity-50"
                  >
                    <Play className="w-3 h-3" />
                    <span>{runningJobId === job.id ? 'Running...' : 'Run Now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void callEndpoint(
                        `/api/admin/automation/jobs/${encodeURIComponent(job.id)}`,
                        { method: 'PATCH', body: JSON.stringify({ enabled: !job.enabled }) },
                        `${job.name} ${job.enabled ? 'paused' : 'resumed'}.`,
                      )
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-semibold ${
                      job.enabled ? 'border-[#EF4444]/50 text-[#EF4444]' : 'border-[#22C55E]/50 text-[#22C55E]'
                    }`}
                  >
                    {job.enabled ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{job.enabled ? 'Pause' : 'Resume'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#FFFFFF]">Every:</span>
                  <select
                    value={job.intervalMinutes}
                    onChange={(e) =>
                      void callEndpoint(
                        `/api/admin/automation/jobs/${encodeURIComponent(job.id)}`,
                        { method: 'PATCH', body: JSON.stringify({ intervalMinutes: Number(e.target.value) }) },
                        'Job interval updated.',
                      )
                    }
                    className="px-2 py-1 rounded bg-zinc-950 border border-zinc-700 font-mono text-[#FFFFFF]"
                  >
                    <option value={5}>5m</option>
                    <option value={15}>15m</option>
                    <option value={20}>20m</option>
                    <option value={30}>30m</option>
                    <option value={60}>60m</option>
                    <option value={360}>6h</option>
                    <option value={1440}>24h</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {subView === 'verification' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'All Archived'],
                ['held_for_review', 'Held for Review'],
                ['UNCONFIRMED', 'Unconfirmed'],
                ['VERIFIED', 'Verified'],
                ['OFFICIAL SOURCE', 'Official Source'],
                ['CORRECTED', 'Corrected'],
              ] as const
            ).map(([fid, label]) => (
              <button
                key={fid}
                type="button"
                onClick={() => setQueueFilter(fid)}
                className={`px-3 py-1.5 rounded-lg border font-semibold ${
                  queueFilter === fid
                    ? 'bg-[#15803D] border-[#22C55E] text-[#FFFFFF]'
                    : 'bg-zinc-900 border-zinc-800 text-[#FFFFFF]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredQueue.length === 0 ? (
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 text-center text-[#FFFFFF]">
                No stories match the selected verification filter.
              </div>
            ) : (
              filteredQueue.slice(0, 40).map((item) => (
                <div key={item.id} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-bold uppercase ${
                          item.verificationStatus === 'VERIFIED' || item.verificationStatus === 'OFFICIAL SOURCE'
                            ? 'text-[#22C55E]'
                            : item.verificationStatus === 'DISPUTED' || item.verificationStatus === 'RETRACTED'
                              ? 'text-[#EF4444]'
                              : 'text-[#3B82F6]'
                        }`}
                      >
                        {item.verificationStatus}
                      </span>
                      <span className="text-[#FFFFFF]">·</span>
                      <span className="font-semibold text-[#3B82F6]">{item.category}</span>
                      <span className="text-[#FFFFFF]">·</span>
                      <span
                        className={`font-mono font-semibold ${
                          item.publishState === 'published' ? 'text-[#22C55E]' : 'text-[#EF4444]'
                        }`}
                      >
                        {item.publishState}
                      </span>
                      <span className="font-mono text-[#FFFFFF]">
                        ({item.supportingSources.length} domain{item.supportingSources.length === 1 ? '' : 's'})
                      </span>
                    </div>
                    <span className="font-mono text-[#FFFFFF]">{formatTimestamp(item.publishedAt)}</span>
                  </div>

                  <div className="text-sm font-bold text-[#FFFFFF]">{item.headline}</div>
                  <p className="text-[#FFFFFF]">{item.summary}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#FFFFFF]">
                    <span>Source: {item.sourceName} ({item.sourceDomain})</span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#22C55E] font-semibold hover:underline"
                    >
                      <span>Open Original</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {item.anomalyFlags.length > 0 && (
                      <span className="text-[#EF4444] font-semibold">Flags: {item.anomalyFlags.join(', ')}</span>
                    )}
                  </div>

                  {item.correctionHistory.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] space-y-1">
                      <div className="font-semibold text-[#3B82F6]">Correction &amp; Moderation Log</div>
                      {item.correctionHistory.slice(0, 3).map((ch) => (
                        <div key={ch.id} className="text-[#FFFFFF]">
                          [{ch.editedAt.slice(0, 16)}] {ch.editedBy}: {ch.previousStatus} → {ch.newStatus} ({ch.note})
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-800">
                    <input
                      type="text"
                      value={noteById[item.id] ?? ''}
                      onChange={(e) => setNoteById({ ...noteById, [item.id]: e.target.value })}
                      placeholder="Optional editorial verification / correction note..."
                      className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                    />
                    {(
                      [
                        ['VERIFIED', 'published', 'Approve & Verify', 'border-[#22C55E]/60 text-[#22C55E]'],
                        ['DISPUTED', 'held_for_review', 'Mark Disputed', 'border-[#EF4444]/60 text-[#EF4444]'],
                        ['CORRECTED', 'published', 'Mark Corrected', 'border-[#3B82F6]/60 text-[#3B82F6]'],
                        ['RETRACTED', 'retracted', 'Retract', 'border-[#EF4444]/60 text-[#EF4444]'],
                      ] as Array<[VerificationStatus, 'published' | 'held_for_review' | 'retracted', string, string]>
                    ).map(([vStatus, pState, btnLabel, cls]) => (
                      <button
                        key={vStatus}
                        type="button"
                        onClick={() =>
                          void callEndpoint(
                            `/api/admin/automation/news/${encodeURIComponent(item.id)}`,
                            {
                              method: 'PATCH',
                              body: JSON.stringify({
                                verificationStatus: vStatus,
                                publishState: pState,
                                note: noteById[item.id] || undefined,
                              }),
                            },
                            `Story marked ${vStatus}.`,
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold ${cls}`}
                      >
                        {btnLabel}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subView === 'sources' && (
        <div className="space-y-5 text-xs">
          <form onSubmit={handleAddSource} className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#3B82F6]">
              Submit New RSS / Atom Source (Enters Pending Review Queue — Never Auto-Trusted)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={srcName}
                onChange={(e) => setSrcName(e.target.value)}
                placeholder="Publisher Name"
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
              <input
                type="url"
                required
                value={srcUrl}
                onChange={(e) => setSrcUrl(e.target.value)}
                placeholder="https://example.com/rss.xml"
                className="lg:col-span-2 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
              <input
                type="text"
                value={srcCat}
                onChange={(e) => setSrcCat(e.target.value)}
                placeholder="Default Category"
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
              <input
                type="text"
                value={srcCountry}
                onChange={(e) => setSrcCountry(e.target.value)}
                placeholder="Country / Region"
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-[#FFFFFF] cursor-pointer">
                <input
                  type="checkbox"
                  checked={srcOfficial}
                  onChange={(e) => setSrcOfficial(e.target.checked)}
                  className="accent-[#22C55E]"
                />
                <span>Official Government / UN / Scientific Agency Source</span>
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Review Queue</span>
              </button>
            </div>
          </form>

          <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-[#3B82F6]">
                  <th className="py-3 px-4 font-semibold">Publisher &amp; Feed</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Collected / Fails</th>
                  <th className="py-3 px-4 font-semibold text-right">Governance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.sources.map((s) => (
                  <tr key={s.id} className="hover:bg-zinc-800/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#FFFFFF]">
                        {s.name} {s.isOfficialAgency && <span className="text-[#22C55E] font-mono">[OFFICIAL]</span>}
                      </div>
                      <div className="text-[11px] font-mono text-[#FFFFFF] truncate max-w-md">{s.url}</div>
                      {s.lastError && <div className="text-[11px] text-[#EF4444]">Error: {s.lastError}</div>}
                    </td>
                    <td className="py-3 px-4 text-[#FFFFFF]">{s.defaultCategory}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold uppercase ${
                          s.approvalStatus === 'approved'
                            ? 'text-[#22C55E]'
                            : s.approvalStatus === 'rejected'
                              ? 'text-[#EF4444]'
                              : 'text-[#3B82F6]'
                        }`}
                      >
                        {s.approvalStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#FFFFFF]">
                      {s.itemsCollected} / {s.consecutiveFailures}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {s.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() =>
                              void callEndpoint(
                                `/api/admin/automation/sources/${encodeURIComponent(s.id)}`,
                                { method: 'PATCH', body: JSON.stringify({ approvalStatus: 'approved', enabled: true }) },
                                `${s.name} approved & enabled.`,
                              )
                            }
                            className="px-2.5 py-1 rounded border border-[#22C55E]/60 text-[#22C55E] font-semibold"
                          >
                            Approve
                          </button>
                        )}
                        {s.approvalStatus === 'approved' && (
                          <button
                            type="button"
                            onClick={() =>
                              void callEndpoint(
                                `/api/admin/automation/sources/${encodeURIComponent(s.id)}`,
                                { method: 'PATCH', body: JSON.stringify({ enabled: !s.enabled }) },
                                `${s.name} ${s.enabled ? 'disabled' : 'enabled'}.`,
                              )
                            }
                            className={`px-2.5 py-1 rounded border font-semibold ${
                              s.enabled ? 'border-[#22C55E]/60 text-[#22C55E]' : 'border-[#EF4444]/60 text-[#EF4444]'
                            }`}
                          >
                            {s.enabled ? 'Enabled' : 'Disabled'}
                          </button>
                        )}
                        {s.approvalStatus !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() =>
                              void callEndpoint(
                                `/api/admin/automation/sources/${encodeURIComponent(s.id)}`,
                                { method: 'PATCH', body: JSON.stringify({ approvalStatus: 'rejected', enabled: false }) },
                                `${s.name} rejected.`,
                              )
                            }
                            className="px-2.5 py-1 rounded border border-[#EF4444]/50 text-[#EF4444] font-semibold"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subView === 'policies' && (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-bold text-[#3B82F6]">Category Auto-Publish &amp; Verification Threshold Policies</h3>
            <p className="text-[#FFFFFF] mt-0.5">
              High-sensitivity categories can require multi-source verification or hold unconfirmed items for human inspection before appearing publicly.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-[#3B82F6]">
                  <th className="py-2.5 px-3 font-semibold">Category</th>
                  <th className="py-2.5 px-3 font-semibold">Auto-Publish</th>
                  <th className="py-2.5 px-3 font-semibold">Minimum Threshold</th>
                  <th className="py-2.5 px-3 font-semibold">Hold Single-Source Unconfirmed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.publishPolicies.map((pol) => (
                  <tr key={pol.category}>
                    <td className="py-2.5 px-3 font-semibold text-[#FFFFFF]">{pol.category}</td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() =>
                          void callEndpoint(
                            '/api/admin/automation/policies',
                            { method: 'PUT', body: JSON.stringify({ policies: [{ ...pol, autoPublish: !pol.autoPublish }] }) },
                            `Updated ${pol.category} auto-publish policy.`,
                          )
                        }
                        className={`px-2.5 py-1 rounded border font-semibold ${
                          pol.autoPublish ? 'border-[#22C55E]/50 text-[#22C55E]' : 'border-[#EF4444]/50 text-[#EF4444]'
                        }`}
                      >
                        {pol.autoPublish ? 'Auto-Publish ON' : 'Manual Only'}
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        value={pol.minVerification}
                        onChange={(e) =>
                          void callEndpoint(
                            '/api/admin/automation/policies',
                            {
                              method: 'PUT',
                              body: JSON.stringify({
                                policies: [{ ...pol, minVerification: e.target.value }],
                              }),
                            },
                            `Updated threshold for ${pol.category}.`,
                          )
                        }
                        className="px-2.5 py-1 rounded bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                      >
                        <option value="DEVELOPING">DEVELOPING+</option>
                        <option value="VERIFIED">VERIFIED (2+ domains)</option>
                        <option value="OFFICIAL SOURCE">OFFICIAL SOURCE Only</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={pol.requireHumanReviewForUnconfirmed}
                        onChange={(e) =>
                          void callEndpoint(
                            '/api/admin/automation/policies',
                            {
                              method: 'PUT',
                              body: JSON.stringify({
                                policies: [{ ...pol, requireHumanReviewForUnconfirmed: e.target.checked }],
                              }),
                            },
                            `Updated human-review guard for ${pol.category}.`,
                          )
                        }
                        className="accent-[#22C55E]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subView === 'anomalies' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#EF4444] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Detected Feed &amp; Price Anomalies ({data.anomalies.length})</span>
            </h3>
            {data.anomalies.length === 0 ? (
              <p className="text-[#22C55E]">Zero open anomalies detected across feeds and price archives.</p>
            ) : (
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                {data.anomalies.map((anm) => (
                  <div key={anm.id} className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={anm.severity === 'critical' ? 'text-[#EF4444] font-bold uppercase' : 'text-[#3B82F6] font-bold uppercase'}>
                        {anm.type.replace('_', ' ')} · {anm.severity}
                      </span>
                      <span className="font-mono text-[#FFFFFF]">{formatTimestamp(anm.detectedAt)}</span>
                    </div>
                    <div className="font-semibold text-[#FFFFFF]">{anm.title}</div>
                    <p className="text-[#FFFFFF]">{anm.details}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className={`font-mono ${anm.status === 'resolved' ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                        Status: {anm.status}
                      </span>
                      {anm.status !== 'resolved' && (
                        <button
                          type="button"
                          onClick={() =>
                            void callEndpoint(
                              `/api/admin/automation/anomalies/${encodeURIComponent(anm.id)}`,
                              { method: 'PATCH', body: JSON.stringify({ status: 'resolved' }) },
                              'Anomaly marked resolved.',
                            )
                          }
                          className="px-2 py-0.5 rounded border border-[#22C55E]/50 text-[#22C55E] font-semibold"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#3B82F6] flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#22C55E]" />
              <span>Coverage Gaps &amp; Expansion Suggestions ({data.suggestions.length})</span>
            </h3>
            {data.suggestions.length === 0 ? (
              <p className="text-[#FFFFFF]">No pending platform suggestions right now.</p>
            ) : (
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                {data.suggestions.map((sug) => (
                  <div key={sug.id} className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#22C55E] uppercase">{sug.category.replace('_', ' ')}</span>
                      <span className="font-mono text-[#FFFFFF]">{sug.status}</span>
                    </div>
                    <div className="font-semibold text-[#FFFFFF]">{sug.title}</div>
                    <p className="text-[#FFFFFF]">{sug.rationale}</p>
                    <div className="text-[#3B82F6]">Action: {sug.suggestedAction}</div>
                    {sug.status === 'pending' && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            void callEndpoint(
                              `/api/admin/automation/suggestions/${encodeURIComponent(sug.id)}`,
                              { method: 'PATCH', body: JSON.stringify({ status: 'accepted' }) },
                              'Suggestion accepted.',
                            )
                          }
                          className="px-2.5 py-0.5 rounded border border-[#22C55E]/50 text-[#22C55E] font-semibold"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void callEndpoint(
                              `/api/admin/automation/suggestions/${encodeURIComponent(sug.id)}`,
                              { method: 'PATCH', body: JSON.stringify({ status: 'dismissed' }) },
                              'Suggestion dismissed.',
                            )
                          }
                          className="px-2.5 py-0.5 rounded border border-zinc-700 text-[#FFFFFF] font-semibold"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subView === 'logs' && (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-[#3B82F6]">Automation Scheduler Execution Logs</h3>
          <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-[#3B82F6]">
                  <th className="py-2 pr-3 font-semibold">Job</th>
                  <th className="py-2 pr-3 font-semibold">Trigger</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Summary</th>
                  <th className="py-2 font-semibold text-right">Duration / Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.jobLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 font-semibold text-[#FFFFFF]">{log.jobName}</td>
                    <td className="py-2 pr-3 font-mono text-[#3B82F6]">{log.trigger}</td>
                    <td className={`py-2 pr-3 font-semibold ${log.ok ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                      {log.ok ? 'Success' : 'Failed'}
                    </td>
                    <td className="py-2 pr-3 text-[#FFFFFF]">{log.summary}</td>
                    <td className="py-2 text-right font-mono tabular-nums text-[#FFFFFF] whitespace-nowrap">
                      {log.durationMs}ms · {formatTimestamp(log.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
