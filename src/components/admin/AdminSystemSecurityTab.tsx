import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Check,
  Database,
  Download,
  KeyRound,
  LayoutGrid,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  Settings,
  Shield,
  Trash2,
} from 'lucide-react';
import {
  type AiControlSettings,
  DEFAULT_SECTIONS_ORDER,
  type HomepageSectionsConfig,
  type PublicSiteSettings,
} from '../../context/SiteConfigContext';
import { formatTimestamp } from '../../utils/formatters';
import {
  type AdminActor,
  type AdminOverviewPayload,
  formatBytes,
  SECTION_METADATA,
} from './adminTypes';

interface AdminSystemSecurityTabProps {
  mode: 'ai' | 'integrations' | 'structure' | 'database' | 'security' | 'settings';
  data: AdminOverviewPayload;
  actor: AdminActor;
  authToken: string;
  onApiCall: (url: string, options: RequestInit, successMsg?: string) => Promise<boolean>;
  onRefresh: () => Promise<void>;
  onToast: (ok: boolean, text: string) => void;
}

const NAV_LINKS_LIST = [
  { path: '/feed', label: 'My Feed' },
  { path: '/ai-assistant', label: 'AI Assistant' },
  { path: '/world-explorer', label: 'World Explorer' },
  { path: '/news', label: 'News' },
  { path: '/weather', label: 'Weather' },
  { path: '/markets', label: 'Markets' },
  { path: '/sports', label: 'Sports' },
  { path: '/jobs', label: 'Jobs' },
  { path: '/flights', label: 'Flights' },
  { path: '/tools', label: 'Tools' },
  { path: '/articles', label: 'Articles' },
  { path: '/contact', label: 'Contact' },
];

export function AdminSystemSecurityTab({
  mode,
  data,
  actor,
  authToken,
  onApiCall,
  onRefresh,
  onToast,
}: AdminSystemSecurityTabProps) {
  const [aiDraft, setAiDraft] = useState<AiControlSettings>(data.aiConfig);
  const [settingsDraft, setSettingsDraft] = useState<PublicSiteSettings>(data.settings);
  const [busy, setBusy] = useState(false);

  // Integrations live test result
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; latencyMs: number; detail: string }>>({});

  // Custom footer link form
  const [footLabel, setFootLabel] = useState('');
  const [footUrl, setFootUrl] = useState('');

  // Database Restore confirmation & Backup Policy
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);
  const [restoreConfirmText, setRestoreConfirmText] = useState('');
  const [verifyingBackup, setVerifyingBackup] = useState<string | null>(null);
  const [policyDraft, setPolicyDraft] = useState({
    enabled: data.database.backupPolicy?.enabled ?? true,
    frequency: data.database.backupPolicy?.frequency ?? ('daily' as 'daily' | 'weekly'),
    retentionDays: data.database.backupPolicy?.retentionDays ?? 30,
    maxSnapshots: data.database.backupPolicy?.maxSnapshots ?? 25,
    encryptWhenKeyPresent: data.database.backupPolicy?.encryptWhenKeyPresent ?? true,
  });

  // Security password & 2FA TOTP
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [mfaSetup, setMfaSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaDisablePass, setMfaDisablePass] = useState('');

  useEffect(() => setAiDraft(data.aiConfig), [data.aiConfig]);
  useEffect(() => setSettingsDraft(data.settings), [data.settings]);
  useEffect(() => {
    if (data.database.backupPolicy) {
      setPolicyDraft({
        enabled: data.database.backupPolicy.enabled,
        frequency: data.database.backupPolicy.frequency,
        retentionDays: data.database.backupPolicy.retentionDays,
        maxSnapshots: data.database.backupPolicy.maxSnapshots,
        encryptWhenKeyPresent: data.database.backupPolicy.encryptWhenKeyPresent,
      });
    }
  }, [data.database.backupPolicy]);

  if (mode === 'ai') {
    const saveAi = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      await onApiCall('/api/admin/ai', { method: 'PUT', body: JSON.stringify(aiDraft) }, 'AI controls updated.');
      setBusy(false);
    };

    return (
      <form onSubmit={saveAi} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              AI Assistant Control Center
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Control availability, Gemini model selection, enabled research modes, rate throttling, and real usage stats.
            </p>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save AI Config'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-[#3B82F6] font-semibold">GEMINI_API_KEY</div>
            <div className={`text-lg font-bold mt-1 ${data.system.geminiConfigured ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
              {data.system.geminiConfigured ? 'Configured' : 'Not Set'}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-[#3B82F6] font-semibold">Total AI Requests</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF] mt-1">
              {data.telemetry.aiStats.totalRequests}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-[#3B82F6] font-semibold">Successful / Failed</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF] mt-1">
              {data.telemetry.aiStats.successfulRequests} / {data.telemetry.aiStats.failedRequests}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
            <div className="text-[#3B82F6] font-semibold">Last AI Call</div>
            <div className="text-sm font-mono tabular-nums text-[#FFFFFF] mt-1">
              {data.telemetry.aiStats.lastRequestAt ? formatTimestamp(data.telemetry.aiStats.lastRequestAt) : '—'}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex items-center gap-2 font-semibold text-[#FFFFFF] cursor-pointer">
              <input
                type="checkbox"
                checked={aiDraft.enabled}
                onChange={(e) => setAiDraft({ ...aiDraft, enabled: e.target.checked })}
                className="accent-[#22C55E]"
              />
              <span>AI Assistant Enabled</span>
            </label>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Gemini Model</label>
              <select
                value={aiDraft.model}
                onChange={(e) => setAiDraft({ ...aiDraft, model: e.target.value as AiControlSettings['model'] })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
              >
                <option value="gemini-4-hydrogen">gemini-4-hydrogen (Default)</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Default Language</label>
              <select
                value={aiDraft.defaultLanguage}
                onChange={(e) => setAiDraft({ ...aiDraft, defaultLanguage: e.target.value as AiControlSettings['defaultLanguage'] })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
              >
                <option value="Auto">Auto-Detect</option>
                <option value="English">English</option>
                <option value="Urdu">Urdu</option>
                <option value="Roman Urdu">Roman Urdu</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#FFFFFF] mb-1">Max Requests / Min</label>
              <input
                type="number"
                min={1}
                max={120}
                value={aiDraft.maxRequestsPerMinute}
                onChange={(e) => setAiDraft({ ...aiDraft, maxRequestsPerMinute: Number(e.target.value) || 20 })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] font-mono"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <div className="font-semibold text-[#3B82F6] flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#22C55E]" />
              <span>Enabled Research Modes</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['askAnything', 'Ask Anything'],
                  ['summarize', 'Summarize Text'],
                  ['compareCountries', 'Compare Countries'],
                  ['marketExplainer', 'Market Explainer'],
                  ['translate', 'Translate (EN / UR)'],
                  ['shortReport', 'Short Report'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-[#FFFFFF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiDraft.enabledModes[key]}
                    onChange={(e) =>
                      setAiDraft({
                        ...aiDraft,
                        enabledModes: { ...aiDraft.enabledModes, [key]: e.target.checked },
                      })
                    }
                    className="accent-[#22C55E]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </form>
    );
  }

  if (mode === 'integrations') {
    const runProbe = async (id: string) => {
      setTestingId(id);
      try {
        const res = await fetch(`/api/admin/integrations/${encodeURIComponent(id)}/test`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const json = (await res.json()) as { ok?: boolean; latencyMs?: number; detail?: string };
        setTestResults((prev) => ({
          ...prev,
          [id]: {
            ok: Boolean(json.ok),
            latencyMs: json.latencyMs ?? 0,
            detail: json.detail || (json.ok ? 'Healthy' : 'Failed'),
          },
        }));
        await onRefresh();
      } catch {
        onToast(false, 'Connection probe request failed.');
      } finally {
        setTestingId(null);
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              API Providers &amp; Live Integration Monitor
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Monitor real response times, error rates, enable/disable providers, and execute live connection checks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onApiCall('/api/admin/cache/refresh', { method: 'POST' }, 'Server feed caches cleared and refreshed.')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Clear All API Caches</span>
          </button>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-zinc-800 text-[#3B82F6]">
                <th className="py-3 px-4 font-semibold">Integration</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Requests / Errors</th>
                <th className="py-3 px-4 font-semibold text-right">Latency</th>
                <th className="py-3 px-4 font-semibold text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {data.telemetry.providers.map((p) => {
                const probe = testResults[p.id];
                return (
                  <tr key={p.id} className="hover:bg-zinc-800/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#FFFFFF]">{p.name}</div>
                      <div className="text-[#FFFFFF]">
                        {p.provider} · <span className="font-mono">{p.endpointHint}</span>
                      </div>
                      {probe && (
                        <div className={`mt-1 font-medium ${probe.ok ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                          Live probe ({probe.latencyMs}ms): {probe.detail}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold capitalize ${
                          p.status === 'healthy'
                            ? 'text-[#22C55E]'
                            : p.status === 'error' || p.status === 'unconfigured' || p.status === 'degraded'
                              ? 'text-[#EF4444]'
                              : 'text-[#FFFFFF]'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#FFFFFF]">
                      {p.totalRequests} / {p.failedRequests}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#FFFFFF]">
                      {p.lastLatencyMs !== null ? `${p.lastLatencyMs} ms` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={testingId === p.id}
                          onClick={() => void runProbe(p.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-700 hover:border-[#22C55E] font-semibold text-[#FFFFFF]"
                        >
                          <Play className="w-3 h-3 text-[#22C55E]" />
                          <span>{testingId === p.id ? 'Testing...' : 'Test'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void onApiCall(
                              `/api/admin/integrations/${encodeURIComponent(p.id)}`,
                              { method: 'PATCH', body: JSON.stringify({ enabled: !p.enabled }) },
                              `${p.name} ${!p.enabled ? 'enabled' : 'disabled'}.`,
                            )
                          }
                          className={`px-2.5 py-1 rounded-md border font-semibold ${
                            p.enabled ? 'border-[#22C55E]/50 text-[#22C55E]' : 'border-[#EF4444]/50 text-[#EF4444]'
                          }`}
                        >
                          {p.enabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {data.telemetry.systemErrors.length > 0 && (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-2 text-xs">
            <h3 className="text-sm font-semibold text-[#EF4444]">Recent System &amp; Provider Errors</h3>
            <div className="divide-y divide-zinc-800 max-h-52 overflow-y-auto">
              {data.telemetry.systemErrors.slice(0, 15).map((err) => (
                <div key={err.id} className="py-2 flex justify-between gap-3">
                  <div>
                    <span className="font-semibold text-[#EF4444]">{err.source}</span>
                    <span className="text-[#FFFFFF] ml-2">{err.message}</span>
                  </div>
                  <span className="font-mono tabular-nums text-[#FFFFFF] shrink-0">{formatTimestamp(err.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'structure') {
    const orderList =
      Array.isArray(settingsDraft.sectionsOrder) && settingsDraft.sectionsOrder.length > 0
        ? settingsDraft.sectionsOrder
        : DEFAULT_SECTIONS_ORDER;

    const moveSection = (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= orderList.length) return;
      const next = [...orderList];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      setSettingsDraft({ ...settingsDraft, sectionsOrder: next });
    };

    const toggleNavLink = (navPath: string) => {
      const cur = settingsDraft.hiddenNavLinks || [];
      const next = cur.includes(navPath) ? cur.filter((p) => p !== navPath) : [...cur, navPath];
      setSettingsDraft({ ...settingsDraft, hiddenNavLinks: next });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              Pages, Navigation &amp; Homepage Sections Order
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Reorder or hide the 17 homepage sections, customize header links, and add custom footer links. Core /, /admin, /privacy, /terms remain protected.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onApiCall(
                '/api/admin/settings',
                {
                  method: 'PUT',
                  body: JSON.stringify({
                    sections: settingsDraft.sections,
                    sectionsOrder: orderList,
                    hiddenNavLinks: settingsDraft.hiddenNavLinks,
                    customFooterLinks: settingsDraft.customFooterLinks,
                  }),
                },
                'Page structure and navigation updated live.',
              );
              setBusy(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save Layout & Navigation'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <div className="lg:col-span-7 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-[#22C55E]" />
              <span>17 Homepage Sections (Order &amp; Visibility)</span>
            </h3>
            <div className="divide-y divide-zinc-800">
              {orderList.map((key, idx) => {
                const meta = SECTION_METADATA[key];
                const enabled = settingsDraft.sections[key];
                return (
                  <div key={key} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#FFFFFF]">
                        {idx + 1}. {meta?.label ?? key}
                      </div>
                      <div className="text-[11px] text-[#FFFFFF] truncate">{meta?.desc}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        className="p-1 rounded-md border border-zinc-700 text-[#FFFFFF] disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderList.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        className="p-1 rounded-md border border-zinc-700 text-[#FFFFFF] disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsDraft({
                            ...settingsDraft,
                            sections: { ...settingsDraft.sections, [key]: !enabled },
                          })
                        }
                        className={`px-2.5 py-1 rounded-md border font-semibold ${
                          enabled
                            ? 'border-[#22C55E]/50 text-[#22C55E]'
                            : 'border-[#EF4444]/50 text-[#EF4444]'
                        }`}
                      >
                        {enabled ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#3B82F6]">Header Navigation Links</h3>
              <p className="text-[#FFFFFF]">Checked links appear in the public top header bar.</p>
              <div className="grid grid-cols-2 gap-2">
                {NAV_LINKS_LIST.map((nl) => {
                  const visible = !(settingsDraft.hiddenNavLinks || []).includes(nl.path);
                  return (
                    <label key={nl.path} className="flex items-center gap-2 cursor-pointer text-[#FFFFFF]">
                      <input
                        type="checkbox"
                        checked={visible}
                        onChange={() => toggleNavLink(nl.path)}
                        className="accent-[#22C55E]"
                      />
                      <span>{nl.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#3B82F6]">Custom Footer Links</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={footLabel}
                  onChange={(e) => setFootLabel(e.target.value)}
                  placeholder="Label"
                  className="w-1/2 px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
                <input
                  type="text"
                  value={footUrl}
                  onChange={(e) => setFootUrl(e.target.value)}
                  placeholder="/path or https://..."
                  className="w-1/2 px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!footLabel.trim() || !footUrl.trim()) return;
                    setSettingsDraft({
                      ...settingsDraft,
                      customFooterLinks: [
                        ...(settingsDraft.customFooterLinks || []),
                        { label: footLabel.trim(), url: footUrl.trim() },
                      ],
                    });
                    setFootLabel('');
                    setFootUrl('');
                  }}
                  className="px-3 py-1.5 rounded-md bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] font-semibold shrink-0"
                >
                  Add
                </button>
              </div>
              {(settingsDraft.customFooterLinks || []).map((fl, i) => (
                <div key={`${fl.url}-${i}`} className="flex items-center justify-between py-1 border-b border-zinc-800 text-[#FFFFFF]">
                  <span>{fl.label} <span className="font-mono text-[#FFFFFF]">({fl.url})</span></span>
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsDraft({
                        ...settingsDraft,
                        customFooterLinks: settingsDraft.customFooterLinks.filter((_, idx) => idx !== i),
                      })
                    }
                    className="text-[#EF4444] hover:underline font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'database') {
    const isSuper = actor.role === 'super_admin';

    const downloadBackup = async (filename: string) => {
      const res = await fetch(`/api/admin/database/backups/${encodeURIComponent(filename)}/download`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        onToast(false, 'Unable to download backup snapshot.');
        return;
      }
      const text = await res.text();
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    };

    const verifyBackup = async (filename: string) => {
      setVerifyingBackup(filename);
      try {
        const res = await fetch(`/api/admin/database/backups/${encodeURIComponent(filename)}/verify`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const json = (await res.json()) as { ok?: boolean; checksumSha256?: string; encrypted?: boolean; error?: string };
        if (res.ok && json.ok) {
          onToast(true, `Verified ${filename}: SHA-256 ${json.checksumSha256?.slice(0, 12)}... (${json.encrypted ? 'Encrypted' : 'Valid'})`);
          await onRefresh();
        } else {
          onToast(false, json.error || 'Backup verification failed.');
        }
      } catch {
        onToast(false, 'Network error verifying backup integrity.');
      } finally {
        setVerifyingBackup(null);
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              Database Health, Backup &amp; Snapshot Restore
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Engine: {data.database.engine} · Total Size: {formatBytes(data.database.totalBytes)} · Encryption Key:{' '}
              <span className={data.database.encryptionKeyConfigured ? 'text-[#22C55E] font-semibold' : 'text-[#3B82F6] font-semibold'}>
                {data.database.encryptionKeyConfigured ? 'AES-256-GCM Active' : 'SHA-256 Verified (Set BACKUP_ENCRYPTION_KEY in Secrets to encrypt)'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              void onApiCall('/api/admin/database/backup', { method: 'POST' }, 'Full integrity-verified backup snapshot created.')
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Create Backup Snapshot</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-xs">
          {data.database.tables.map((t) => (
            <div key={t.name} className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
              <div className="font-mono text-[#3B82F6] font-semibold">{t.name}</div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF] mt-1">
                {formatBytes(t.bytes)}
              </div>
              {t.records >= 0 && (
                <div className="text-[11px] text-[#22C55E] font-mono tabular-nums mt-0.5">{t.records} records</div>
              )}
            </div>
          ))}
        </div>

        {/* Automated Backup Schedule & Retention Policy */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Automated Backup Schedule &amp; Retention Policy</h3>
            <button
              type="button"
              onClick={() =>
                void onApiCall(
                  '/api/admin/database/backup-policy',
                  { method: 'PUT', body: JSON.stringify(policyDraft) },
                  'Automated backup & retention policy saved.',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Policy</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <label className="flex items-center gap-2 text-[#FFFFFF] cursor-pointer">
              <input
                type="checkbox"
                checked={policyDraft.enabled}
                onChange={(e) => setPolicyDraft({ ...policyDraft, enabled: e.target.checked })}
                className="accent-[#22C55E]"
              />
              <span>Auto-Backup Enabled</span>
            </label>
            <div>
              <label className="block text-[#FFFFFF] mb-1">Frequency</label>
              <select
                value={policyDraft.frequency}
                onChange={(e) => setPolicyDraft({ ...policyDraft, frequency: e.target.value as 'daily' | 'weekly' })}
                className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-[#FFFFFF] mb-1">Retention (Days)</label>
              <input
                type="number"
                min={1}
                max={365}
                value={policyDraft.retentionDays}
                onChange={(e) => setPolicyDraft({ ...policyDraft, retentionDays: Number(e.target.value) || 30 })}
                className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 font-mono text-[#FFFFFF]"
              />
            </div>
            <div>
              <label className="block text-[#FFFFFF] mb-1">Max Snapshots Kept</label>
              <input
                type="number"
                min={3}
                max={200}
                value={policyDraft.maxSnapshots}
                onChange={(e) => setPolicyDraft({ ...policyDraft, maxSnapshots: Number(e.target.value) || 25 })}
                className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 font-mono text-[#FFFFFF]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[#3B82F6]">
            Available Backup Snapshots ({data.database.backups.length})
          </h3>
          {data.database.backups.length === 0 ? (
            <p className="text-[#FFFFFF]">No backup snapshots created yet. Click Create Backup Snapshot above.</p>
          ) : (
            <div className="divide-y divide-zinc-800">
              {data.database.backups.map((b) => (
                <div key={b.filename} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono font-semibold text-[#FFFFFF] flex items-center gap-2">
                      <span>{b.filename}</span>
                      {b.encrypted && <span className="text-[10px] font-bold text-[#22C55E]">[AES-256-GCM]</span>}
                    </div>
                    <div className="font-mono text-[11px] text-[#FFFFFF] tabular-nums">
                      {formatBytes(b.sizeBytes)} · {formatTimestamp(b.createdAt)}
                      {b.checksumSha256 ? ` · SHA-256: ${b.checksumSha256.slice(0, 14)}…` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={verifyingBackup === b.filename}
                      onClick={() => void verifyBackup(b.filename)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#22C55E]/50 text-[#22C55E] hover:bg-[#22C55E]/10 font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{verifyingBackup === b.filename ? 'Verifying...' : 'Verify Integrity'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void downloadBackup(b.filename)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-700 text-[#FFFFFF] hover:border-[#22C55E] font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download JSON</span>
                    </button>
                    {isSuper && (
                      <button
                        type="button"
                        onClick={() => {
                          setRestoreTarget(b.filename);
                          setRestoreConfirmText('');
                        }}
                        className="px-2.5 py-1 rounded-md border border-[#EF4444]/50 text-[#EF4444] hover:bg-[#EF4444]/10 font-semibold"
                      >
                        Restore
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {restoreTarget && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4 text-xs">
              <div className="text-base font-bold text-[#EF4444]">Confirm Snapshot Restore</div>
              <p className="text-[#FFFFFF]">
                Restoring <span className="font-mono font-semibold">{restoreTarget}</span> replaces stored content and settings while preserving active administrator credentials. Type <span className="font-mono font-bold text-[#EF4444]">RESTORE</span> to confirm.
              </p>
              <input
                type="text"
                value={restoreConfirmText}
                onChange={(e) => setRestoreConfirmText(e.target.value)}
                placeholder="Type RESTORE"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 font-mono text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRestoreTarget(null)}
                  className="px-3 py-1.5 rounded-lg border border-zinc-700 text-[#FFFFFF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={restoreConfirmText.trim() !== 'RESTORE'}
                  onClick={async () => {
                    const fn = restoreTarget;
                    setRestoreTarget(null);
                    await onApiCall(
                      '/api/admin/database/restore',
                      { method: 'POST', body: JSON.stringify({ filename: fn, confirmText: 'RESTORE' }) },
                      'Database snapshot restored successfully.',
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] font-semibold disabled:opacity-40"
                >
                  Restore Snapshot
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'security') {
    const curStaff = data.staffAccounts.find((s) => s.id === actor.id);
    const mfaActive = Boolean(curStaff?.mfaEnabled ?? actor.mfaEnabled);

    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            Security, Two-Factor Auth (2FA) &amp; Audit Logs
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Update passwords, enroll RFC 6238 TOTP 2FA, inspect login history, revoke active sessions, and review immutable audit logs.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* Password Change */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await onApiCall(
                '/api/admin/auth/change-password',
                { method: 'POST', body: JSON.stringify({ currentPassword: curPass, newPassword: newPass }) },
                'Administrator password changed.',
              );
              if (ok) {
                setCurPass('');
                setNewPass('');
              }
            }}
            className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#22C55E]" />
              <span>Change Your Admin Password</span>
            </h3>
            <input
              type="password"
              required
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              placeholder="Current password"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New password (min 8 characters)"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#15803D] text-[#FFFFFF] font-semibold hover:bg-[#166534]"
            >
              Update Password
            </button>
          </form>

          {/* 2FA TOTP Card */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#22C55E]" />
              <span>Two-Factor Authentication (TOTP App)</span>
            </h3>
            <p className="text-[#FFFFFF]">
              Status:{' '}
              <span className={mfaActive ? 'text-[#22C55E] font-semibold' : 'text-[#EF4444] font-semibold'}>
                {mfaActive ? 'Enabled on your account' : 'Not enabled'}
              </span>
            </p>

            {!mfaActive && !mfaSetup && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/admin/auth/mfa/setup', {
                      method: 'POST',
                      headers: { Authorization: `Bearer ${authToken}` },
                    });
                    const json = (await res.json()) as {
                      ok?: boolean;
                      secret?: string;
                      otpauthUrl?: string;
                      otpauthUri?: string;
                      error?: string;
                    };
                    const otpauthUrl = json.otpauthUrl || json.otpauthUri;
                    if (res.ok && json.ok && json.secret && otpauthUrl) {
                      setMfaSetup({ secret: json.secret, otpauthUrl });
                    } else {
                      onToast(false, json.error || 'Unable to start 2FA setup.');
                    }
                  } catch {
                    onToast(false, 'Network error while initializing 2FA setup.');
                  }
                }}
                className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] font-semibold"
              >
                Begin 2FA Setup
              </button>
            )}

            {mfaSetup && (
              <div className="space-y-2.5 p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                <div className="font-semibold text-[#3B82F6]">Add this Secret Key in Google Authenticator / Authy:</div>
                <div className="font-mono text-[#22C55E] select-all break-all">{mfaSetup.secret}</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="flex-1 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 font-mono text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await onApiCall(
                        '/api/admin/auth/mfa/enable',
                        { method: 'POST', body: JSON.stringify({ code: mfaCode }) },
                        'Two-Factor Authentication enabled!',
                      );
                      if (ok) {
                        setMfaSetup(null);
                        setMfaCode('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] font-semibold"
                  >
                    Verify &amp; Enable
                  </button>
                </div>
              </div>
            )}

            {mfaActive && (
              <div className="flex gap-2">
                <input
                  type="password"
                  value={mfaDisablePass}
                  onChange={(e) => setMfaDisablePass(e.target.value)}
                  placeholder="Current password to disable 2FA"
                  className="flex-1 px-3 py-1.5 rounded-md bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await onApiCall(
                      '/api/admin/auth/mfa/disable',
                      { method: 'POST', body: JSON.stringify({ currentPassword: mfaDisablePass }) },
                      '2FA disabled.',
                    );
                    if (ok) setMfaDisablePass('');
                  }}
                  className="px-3 py-1.5 rounded-md border border-[#EF4444]/50 text-[#EF4444] font-semibold"
                >
                  Disable 2FA
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Active Sessions + Login History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">
              Active Admin Sessions ({data.activeSessions.length})
            </h3>
            <div className="divide-y divide-zinc-800 max-h-64 overflow-y-auto">
              {data.activeSessions.map((s) => (
                <div key={s.sessionId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#FFFFFF] truncate">
                      {s.name} ({s.role}) {s.sessionId === actor.sessionId && <span className="text-[#22C55E]">· Current</span>}
                    </div>
                    <div className="text-[11px] text-[#FFFFFF] truncate">{s.userAgent}</div>
                  </div>
                  {s.sessionId !== actor.sessionId && (
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/sessions/${encodeURIComponent(s.sessionId)}/revoke`,
                          { method: 'POST' },
                          'Session revoked.',
                        )
                      }
                      className="px-2 py-1 rounded-md border border-[#EF4444]/50 text-[#EF4444] font-semibold shrink-0"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#3B82F6]">Login History</h3>
            <div className="divide-y divide-zinc-800 max-h-64 overflow-y-auto">
              {data.loginHistory.slice(0, 20).map((lh) => (
                <div key={lh.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <span className={lh.success ? 'text-[#22C55E] font-semibold' : 'text-[#EF4444] font-semibold'}>
                      {lh.success ? 'Success' : 'Failed'}
                    </span>
                    <span className="ml-2 text-[#FFFFFF]">{lh.email}</span>
                    <span className="ml-1 text-[#FFFFFF]">({lh.reason})</span>
                  </div>
                  <span className="font-mono tabular-nums text-[#FFFFFF] shrink-0">{formatTimestamp(lh.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Full Audit Trail */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[#3B82F6]">Immutable Administrative Audit Trail</h3>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-[#3B82F6]">
                  <th className="py-2 pr-3 font-semibold">Actor</th>
                  <th className="py-2 pr-3 font-semibold">Module</th>
                  <th className="py-2 pr-3 font-semibold">Action</th>
                  <th className="py-2 font-semibold text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 text-[#FFFFFF]">{log.actorEmail} ({log.actorRole})</td>
                    <td className="py-2 pr-3 text-[#22C55E] capitalize font-semibold">{log.module}</td>
                    <td className="py-2 pr-3 text-[#FFFFFF]">
                      {log.action} {log.target && `— ${log.target}`}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-[#FFFFFF] whitespace-nowrap">
                      {formatTimestamp(log.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // WEBSITE SETTINGS MODE
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onApiCall(
          '/api/admin/settings',
          { method: 'PUT', body: JSON.stringify(settingsDraft) },
          'Website settings saved and applied live.',
        );
        setBusy(false);
      }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            General Website Settings, Branding &amp; Visibility
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Changes update branding, logo/favicon, hero copy, contact details, social links, regional defaults, and maintenance mode.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void onApiCall('/api/admin/settings/reset', { method: 'POST' }, 'Website settings restored to defaults.')
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-zinc-700 text-[#FFFFFF] hover:border-[#EF4444]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 text-xs">
        <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
          <Settings className="w-4 h-4 text-[#22C55E]" />
          <span>Brand Identity, Hero &amp; Contact</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Site Title</label>
            <input
              type="text"
              value={settingsDraft.siteTitle}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, siteTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Tagline</label>
            <input
              type="text"
              value={settingsDraft.siteTagline}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, siteTagline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Custom Logo URL (blank = ZI SVG monogram)</label>
            <input
              type="text"
              value={settingsDraft.logoUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })}
              placeholder="/media-uploads/... or https://..."
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Custom Favicon URL</label>
            <input
              type="text"
              value={settingsDraft.faviconUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, faviconUrl: e.target.value })}
              placeholder="/media-uploads/..."
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Contact Email (Footer, Privacy &amp; Inbox)</label>
            <input
              type="email"
              value={settingsDraft.contactEmail}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Contact Phone Number</label>
            <input
              type="text"
              value={settingsDraft.contactPhone}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-[#FFFFFF] mb-1">Homepage Hero Headline</label>
          <input
            type="text"
            value={settingsDraft.heroTitle}
            onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
          />
        </div>

        <div>
          <label className="block font-semibold text-[#FFFFFF] mb-1">Homepage Hero Subtitle</label>
          <textarea
            rows={2}
            value={settingsDraft.heroSubtitle}
            onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] resize-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-[#FFFFFF] mb-1">Site Description (Footer &amp; Structured Data)</label>
          <textarea
            rows={2}
            value={settingsDraft.siteDescription}
            onChange={(e) => setSettingsDraft({ ...settingsDraft, siteDescription: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] resize-none"
          />
        </div>

        {/* Social Media Links */}
        <div className="pt-2 border-t border-zinc-800 space-y-2">
          <div className="font-semibold text-[#3B82F6]">Official Social Media Links (Displayed in Footer when set)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(['facebook', 'twitter', 'youtube', 'linkedin', 'instagram', 'whatsapp'] as const).map((net) => (
              <input
                key={net}
                type="text"
                value={settingsDraft.socialLinks?.[net] ?? ''}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    socialLinks: { ...settingsDraft.socialLinks, [net]: e.target.value },
                  })
                }
                placeholder={`${net.charAt(0).toUpperCase() + net.slice(1)} URL`}
                className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            ))}
          </div>
        </div>

        {/* Regional & Operational Flags */}
        <div className="pt-2 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Default Language</label>
            <select
              value={settingsDraft.defaultLanguage}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultLanguage: e.target.value as PublicSiteSettings['defaultLanguage'] })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            >
              <option value="en">English</option>
              <option value="ur">Urdu</option>
              <option value="ur-Latn">Roman Urdu</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Default Currency</label>
            <select
              value={settingsDraft.defaultCurrency}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultCurrency: e.target.value as PublicSiteSettings['defaultCurrency'] })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
            >
              {['PKR', 'USD', 'EUR', 'GBP', 'AED', 'SAR'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#FFFFFF] mb-1">Default Timezone</label>
            <input
              type="text"
              value={settingsDraft.defaultTimezone}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultTimezone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] font-mono"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-800 space-y-3">
          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 font-semibold text-[#FFFFFF] cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.publicVisibility}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, publicVisibility: e.target.checked })}
                className="accent-[#22C55E]"
              />
              <span>Website Publicly Visible (unchecked = Private Mode while /admin stays active)</span>
            </label>
            <label className="inline-flex items-center gap-2 font-semibold text-[#EF4444] cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.maintenanceMode.enabled}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    maintenanceMode: { ...settingsDraft.maintenanceMode, enabled: e.target.checked },
                  })
                }
                className="accent-[#EF4444]"
              />
              <span>Maintenance Mode Active</span>
            </label>
          </div>
          {settingsDraft.maintenanceMode.enabled && (
            <input
              type="text"
              value={settingsDraft.maintenanceMode.message}
              onChange={(e) =>
                setSettingsDraft({
                  ...settingsDraft,
                  maintenanceMode: { ...settingsDraft.maintenanceMode, message: e.target.value },
                })
              }
              placeholder="Maintenance notice displayed to public visitors"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-[#EF4444]/50 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
            />
          )}
        </div>
      </div>
    </form>
  );
}
