import { useState } from 'react';
import {
  Activity,
  Bell,
  Database,
  Download,
  FileText,
  Image,
  Megaphone,
  Newspaper,
  RefreshCw,
  Server,
  Shield,
  Users,
} from 'lucide-react';
import { ARTICLES } from '../../data/articles';
import { formatTimestamp } from '../../utils/formatters';
import {
  type AdminModuleTab,
  type AdminOverviewPayload,
  formatBytes,
  formatUptime,
} from './adminTypes';

interface AdminOverviewAnalyticsProps {
  mode: 'overview' | 'analytics';
  data: AdminOverviewPayload;
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onNavigateTab: (tab: AdminModuleTab) => void;
  onRefreshCaches: () => Promise<unknown>;
  onRunAlerts: () => Promise<unknown>;
  onToggleMaintenance: () => Promise<unknown>;
}

function TrafficChart({
  points,
}: {
  points: AdminOverviewPayload['telemetry']['dailyTraffic'];
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const last14 = points.slice(-14);
  if (last14.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-[#FFFFFF]">
        Traffic chart populates automatically as real visitors and API calls occur.
      </div>
    );
  }

  const width = 640;
  const height = 180;
  const padX = 24;
  const padY = 18;
  const maxVal = Math.max(10, ...last14.map((d) => Math.max(d.pageViews, d.apiRequests)));

  const xAt = (i: number) =>
    last14.length === 1 ? width / 2 : padX + (i / (last14.length - 1)) * (width - padX * 2);
  const yAt = (v: number) => height - padY - (v / maxVal) * (height - padY * 2);

  const pvLine = last14.map((d, i) => `${xAt(i)},${yAt(d.pageViews)}`).join(' ');
  const apiLine = last14.map((d, i) => `${xAt(i)},${yAt(d.apiRequests)}`).join(' ');
  const activePoint = hoverIdx !== null ? last14[hoverIdx] : last14[last14.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#FFFFFF]">
            <span className="w-2.5 h-0.5 bg-[#22C55E] inline-block" /> Page Views
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#FFFFFF]">
            <span className="w-2.5 h-0.5 bg-[#3B82F6] inline-block" /> API Requests
          </span>
        </div>
        {activePoint && (
          <div className="font-mono tabular-nums text-[#FFFFFF]">
            {activePoint.date}: <span className="text-[#22C55E] font-semibold">{activePoint.pageViews}</span> views ·{' '}
            <span className="text-[#3B82F6] font-semibold">{activePoint.apiRequests}</span> API ·{' '}
            <span className="text-[#FFFFFF] font-semibold">{activePoint.uniqueVisitors}</span> unique
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 overflow-visible"
        role="img"
        aria-label="14-day page views and API requests chart"
      >
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = yAt(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="#27272A"
                strokeDasharray="3 3"
              />
              <text
                x={0}
                y={y + 3}
                className="fill-[#FFFFFF] text-[9px] font-mono"
              >
                {Math.round(maxVal * ratio)}
              </text>
            </g>
          );
        })}

        <polyline
          fill="none"
          stroke="#3B82F6"
          strokeWidth="1.75"
          points={apiLine}
          strokeLinejoin="round"
        />
        <polyline
          fill="none"
          stroke="#22C55E"
          strokeWidth="2.25"
          points={pvLine}
          strokeLinejoin="round"
        />

        {last14.map((d, i) => (
          <g
            key={d.date}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
            className="cursor-pointer"
          >
            <circle cx={xAt(i)} cy={yAt(d.pageViews)} r={hoverIdx === i ? 4.5 : 2.5} fill="#22C55E" />
            <circle cx={xAt(i)} cy={yAt(d.apiRequests)} r={hoverIdx === i ? 4 : 2} fill="#3B82F6" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function AdminOverviewAnalytics({
  mode,
  data,
  refreshing,
  onRefresh,
  onNavigateTab,
  onRefreshCaches,
  onRunAlerts,
  onToggleMaintenance,
}: AdminOverviewAnalyticsProps) {
  const publishedCmsCount = data.cmsArticles.filter((a) => !a.deletedAt && a.status === 'published').length;
  const activeNewsCount = data.bulletins.filter((b) => b.active).length;
  const activeAnnouncementsCount = data.announcements.filter((a) => a.active).length;
  const healthyProviders = data.telemetry.providers.filter((p) => p.enabled && p.status !== 'error' && p.status !== 'unconfigured').length;
  const failedProviders = data.telemetry.providers.filter((p) => p.status === 'error' || p.status === 'unconfigured').length;
  const unreadContacts = data.contactMessages.filter((c) => c.status === 'unread').length;
  const pendingReports = data.moderationReports.filter((r) => r.status === 'pending').length;

  const totalDevices =
    data.telemetry.deviceCounts.desktop +
    data.telemetry.deviceCounts.mobile +
    data.telemetry.deviceCounts.tablet;

  const exportCsv = () => {
    const rows = [
      ['Date', 'PageViews', 'UniqueVisitors', 'ApiRequests', 'Errors'],
      ...data.telemetry.dailyTraffic.map((d) => [
        d.date,
        String(d.pageViews),
        String(d.uniqueVisitors),
        String(d.apiRequests),
        String(d.errors),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-life-helper-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            {mode === 'overview' ? 'Platform Operations Overview' : 'Traffic, Engagement & Telemetry Analytics'}
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            {mode === 'overview'
              ? 'Real-time platform metrics, API integrations health, content inventory, and latest administrative actions.'
              : 'Real server-recorded page views, device distribution, popular hubs, tools, markets, and user searches.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {mode === 'analytics' && (
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-[#FFFFFF] hover:border-[#22C55E] whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void onRefresh()}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Live Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Top KPI Grid (Single-elevation cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            label: 'Registered Users',
            value: String(data.userStats.totalUsers),
            sub: `${data.userStats.activeUsers} active · ${data.userStats.newUsers7d} new (7d)`,
            icon: Users,
            tab: 'users' as AdminModuleTab,
          },
          {
            label: 'Total Page Views',
            value: String(data.telemetry.totalPageViews),
            sub: `${data.telemetry.uniqueVisitorsToday} unique today`,
            icon: Activity,
            tab: 'analytics' as AdminModuleTab,
          },
          {
            label: 'Published Articles',
            value: String(publishedCmsCount + ARTICLES.length),
            sub: `${publishedCmsCount} CMS + ${ARTICLES.length} core`,
            icon: FileText,
            tab: 'content' as AdminModuleTab,
          },
          {
            label: 'News & Bulletins',
            value: String(activeNewsCount),
            sub: `${data.bulletins.length} total bulletins`,
            icon: Newspaper,
            tab: 'news' as AdminModuleTab,
          },
          {
            label: 'Announcements & Media',
            value: `${activeAnnouncementsCount} / ${data.mediaAssets.length}`,
            sub: `Scoped banners / assets`,
            icon: Image,
            tab: 'announcements' as AdminModuleTab,
          },
          {
            label: 'API Providers',
            value: `${healthyProviders} / ${data.telemetry.providers.length}`,
            sub: failedProviders > 0 ? `${failedProviders} need attention` : 'All feeds operational',
            icon: Server,
            tab: 'integrations' as AdminModuleTab,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigateTab(kpi.tab)}
              className="text-left rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/60 p-4 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#3B82F6] font-semibold">
                <span className="truncate">{kpi.label}</span>
                <Icon className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E] mt-1.5">
                {kpi.value}
              </div>
              <div className="text-[11px] text-[#FFFFFF] mt-1 truncate tabular-nums">
                {kpi.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Traffic Chart + System Health Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-xl bg-zinc-900 border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">
              14-Day Real Platform Traffic &amp; API Volume
            </h3>
            <span className="text-xs font-mono tabular-nums text-[#FFFFFF]">
              {data.telemetry.totalApiRequests} total API calls · <span className={data.telemetry.totalErrors > 0 ? 'text-[#EF4444]' : 'text-[#22C55E]'}>{data.telemetry.totalErrors} errors</span>
            </span>
          </div>
          <TrafficChart points={data.telemetry.dailyTraffic} />
        </div>

        <div className="lg:col-span-4 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#3B82F6]">
              Server, Database &amp; Queue Health
            </h3>
            <span className="text-xs font-semibold text-[#22C55E]">Healthy</span>
          </div>
          <div className="divide-y divide-zinc-800 text-xs">
            <div className="py-2 flex justify-between">
              <span className="text-[#FFFFFF]">Runtime Uptime</span>
              <span className="font-mono tabular-nums text-[#FFFFFF]">
                {formatUptime(data.system.uptimeSeconds)} ({data.system.nodeVersion})
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-[#FFFFFF]">Memory RSS / Heap</span>
              <span className="font-mono tabular-nums text-[#FFFFFF]">
                {data.system.memoryRssMb} MB / {data.system.heapUsedMb} MB
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-[#FFFFFF]">Database Storage</span>
              <span className="font-mono tabular-nums text-[#FFFFFF]">
                {formatBytes(data.database.totalBytes)}
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-[#FFFFFF]">Unread Inbox / Reports</span>
              <span className="font-mono tabular-nums text-[#FFFFFF]">
                {unreadContacts} inbox · {pendingReports} reports
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-[#FFFFFF]">AI Requests (Success / Total)</span>
              <span className="font-mono tabular-nums text-[#FFFFFF]">
                {data.telemetry.aiStats.successfulRequests} / {data.telemetry.aiStats.totalRequests}
              </span>
            </div>
          </div>

          {mode === 'overview' && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => void onRefreshCaches()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#22C55E]" />
                <span>Clear Caches</span>
              </button>
              <button
                type="button"
                onClick={() => void onRunAlerts()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-zinc-950 border border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]"
              >
                <Bell className="w-3.5 h-3.5 text-[#22C55E]" />
                <span>Check Alerts</span>
              </button>
              <button
                type="button"
                onClick={() => void onToggleMaintenance()}
                className={`col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border ${
                  data.settings.maintenanceMode.enabled
                    ? 'bg-[#B91C1C] text-[#FFFFFF] border-[#EF4444]'
                    : 'bg-zinc-950 border-zinc-800 text-[#FFFFFF] hover:border-[#EF4444]'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>
                  {data.settings.maintenanceMode.enabled ? 'Disable Maintenance Mode' : 'Enable Maintenance Mode'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Deep Dive Tables (Popular Pages, Tools, Markets, Searches, Devices) */}
      {mode === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Device Distribution */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Visitor Device Breakdown</h3>
            {(['desktop', 'mobile', 'tablet'] as const).map((dev) => {
              const count = data.telemetry.deviceCounts[dev];
              const pct = totalDevices > 0 ? Math.round((count / totalDevices) * 100) : 0;
              return (
                <div key={dev} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="capitalize text-[#FFFFFF]">{dev}</span>
                    <span className="font-mono tabular-nums text-[#22C55E]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-[#22C55E] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Popular Pages */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Top Visited Pages</h3>
            {data.telemetry.topPages.length === 0 ? (
              <p className="text-xs text-[#FFFFFF]">No route views tracked yet.</p>
            ) : (
              <div className="divide-y divide-zinc-800 text-xs max-h-56 overflow-y-auto">
                {data.telemetry.topPages.slice(0, 8).map((p) => (
                  <div key={p.path} className="py-1.5 flex justify-between gap-2">
                    <span className="font-mono truncate text-[#FFFFFF]">{p.path}</span>
                    <span className="font-mono tabular-nums text-[#22C55E] font-semibold shrink-0">{p.views}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Markets */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Most Viewed Markets</h3>
            {data.telemetry.topMarkets.length === 0 ? (
              <p className="text-xs text-[#FFFFFF]">Open any market category detail page to see telemetry here.</p>
            ) : (
              <div className="divide-y divide-zinc-800 text-xs max-h-56 overflow-y-auto">
                {data.telemetry.topMarkets.slice(0, 8).map((m) => (
                  <div key={m.market} className="py-1.5 flex justify-between gap-2">
                    <span className="capitalize truncate text-[#FFFFFF]">{m.market}</span>
                    <span className="font-mono tabular-nums text-[#22C55E] font-semibold shrink-0">{m.views}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Tools */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Popular Tools &amp; Calculators</h3>
            {data.telemetry.topTools.length === 0 ? (
              <p className="text-xs text-[#FFFFFF]">Tool selections appear here automatically.</p>
            ) : (
              <div className="divide-y divide-zinc-800 text-xs max-h-56 overflow-y-auto">
                {data.telemetry.topTools.slice(0, 8).map((t) => (
                  <div key={t.tool} className="py-1.5 flex justify-between gap-2">
                    <span className="truncate text-[#FFFFFF]">{t.tool}</span>
                    <span className="font-mono tabular-nums text-[#22C55E] font-semibold shrink-0">{t.uses}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Searches */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3 md:col-span-2">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Popular Search Queries</h3>
            {data.telemetry.topSearches.length === 0 ? (
              <p className="text-xs text-[#FFFFFF]">Searches entered by visitors appear here.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 text-xs">
                {data.telemetry.topSearches.slice(0, 12).map((s) => (
                  <div key={s.query} className="py-1.5 border-b border-zinc-800 flex justify-between gap-2">
                    <span className="truncate text-[#FFFFFF]">{s.query}</span>
                    <span className="font-mono tabular-nums text-[#22C55E] font-semibold shrink-0">{s.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Overview Bottom Grid: Recent Admin Activities & Quick Module Jumps */}
      {mode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#3B82F6]">Recent Administrative Activities</h3>
              <button
                type="button"
                onClick={() => onNavigateTab('security')}
                className="text-xs font-semibold text-[#22C55E] hover:underline"
              >
                Full Audit Trail
              </button>
            </div>
            {data.auditLogs.length === 0 ? (
              <p className="text-xs text-[#FFFFFF]">Administrative actions are logged here automatically.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[#3B82F6]">
                      <th className="py-2 pr-3 font-semibold">Action</th>
                      <th className="py-2 pr-3 font-semibold">Actor</th>
                      <th className="py-2 pr-3 font-semibold">Module</th>
                      <th className="py-2 font-semibold text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {data.auditLogs.slice(0, 8).map((log) => (
                      <tr key={log.id} className="hover:bg-zinc-800/40">
                        <td className="py-2 pr-3 text-[#FFFFFF] font-medium">
                          {log.action}
                          {log.target && <span className="text-[#FFFFFF]/80"> · {log.target}</span>}
                        </td>
                        <td className="py-2 pr-3 text-[#FFFFFF] truncate max-w-[140px]">
                          {log.actorEmail}
                        </td>
                        <td className="py-2 pr-3 text-[#22C55E] capitalize">{log.module}</td>
                        <td className="py-2 text-right font-mono tabular-nums text-[#FFFFFF] whitespace-nowrap">
                          {formatTimestamp(log.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Quick Control Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                { label: 'Publish Article', tab: 'content' as AdminModuleTab, icon: FileText },
                { label: 'Post News Bulletin', tab: 'news' as AdminModuleTab, icon: Newspaper },
                { label: 'Scoped Banners', tab: 'announcements' as AdminModuleTab, icon: Megaphone },
                { label: 'Upload Poster / Image', tab: 'media' as AdminModuleTab, icon: Image },
                { label: 'API Provider Health', tab: 'integrations' as AdminModuleTab, icon: Server },
                { label: 'Backup / Restore DB', tab: 'database' as AdminModuleTab, icon: Database },
              ].map((sc) => {
                const Icon = sc.icon;
                return (
                  <button
                    key={sc.tab}
                    type="button"
                    onClick={() => onNavigateTab(sc.tab)}
                    className="flex items-center gap-2 p-3 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-[#22C55E] text-left font-medium text-[#FFFFFF] transition-colors"
                  >
                    <Icon className="w-4 h-4 text-[#22C55E] shrink-0" />
                    <span className="truncate">{sc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
