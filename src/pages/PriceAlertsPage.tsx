import { FormEvent, useEffect, useState } from 'react';
import { Bell, CheckCircle2, Mail, Play, Plus, RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { AlertTriggerNotification, PriceAlertRule } from '../types';
import { formatNumber, formatTimestamp } from '../utils/formatters';

interface AssetOption {
  assetKey: string;
  label: string;
  category: string;
  unit: string;
}

export function PriceAlertsPage() {
  const { recordView } = usePersonalStore();
  const [alerts, setAlerts] = useState<PriceAlertRule[]>([]);
  const [notifications, setNotifications] = useState<AlertTriggerNotification[]>([]);
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({});
  const [assetCatalog, setAssetCatalog] = useState<AssetOption[]>([]);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [lastMonitorRunAt, setLastMonitorRunAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const [assetKey, setAssetKey] = useState('GC=F');
  const [condition, setCondition] = useState<'above' | 'below' | 'pct_change'>('above');
  const [targetValue, setTargetValue] = useState('2800');
  const [notifyBrowser, setNotifyBrowser] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [browserPermission, setBrowserPermission] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
  );

  const loadState = async () => {
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setCurrentPrices(data.currentPrices || {});
      setAssetCatalog(Array.isArray(data.assetCatalog) ? data.assetCatalog : []);
      setEmailConfigured(Boolean(data.emailConfigured));
      setLastMonitorRunAt(data.lastMonitorRunAt || null);
    } catch {
      // Ignore network hiccup
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    recordView({ title: 'Smart Price Alert System', path: '/price-alerts', category: 'Markets' });
    void loadState();
  }, [recordView]);

  const selectedCurrentPrice = currentPrices[assetKey];

  const handleRequestBrowserPermission = async () => {
    if (typeof Notification === 'undefined') {
      setBrowserPermission('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setBrowserPermission(perm);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetKey,
          condition,
          targetValue: Number(targetValue),
          notifyBrowser,
          notifyEmail,
          emailAddress,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback(json.error || 'Unable to save price alert.');
        return;
      }
      setFeedback('Price alert rule created and registered with the 5-minute monitor.');
      await loadState();
    } catch {
      setFeedback('Failed to save alert.');
    }
  };

  const handleCheckNow = async () => {
    setChecking(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/alerts/check', { method: 'POST' });
      const data = await res.json();
      const fired = Array.isArray(data.newlyTriggered) ? data.newlyTriggered : [];
      if (fired.length > 0) {
        setFeedback(`${fired.length} price alert(s) triggered on live rates!`);
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          for (const n of fired as AlertTriggerNotification[]) {
            new Notification(`Daily Life Helper Price Alert: ${n.assetLabel}`, { body: n.message });
          }
        }
      } else {
        setFeedback(`Checked ${data.checked ?? 0} active alert(s) against live market rates—no thresholds crossed yet.`);
      }
      await loadState();
    } catch {
      setFeedback('Could not execute live alert check.');
    } finally {
      setChecking(false);
    }
  };

  const toggleRuleActive = async (rule: PriceAlertRule) => {
    await fetch(`/api/alerts/${encodeURIComponent(rule.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !rule.active }),
    });
    await loadState();
  };

  const deleteRule = async (id: string) => {
    await fetch(`/api/alerts/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadState();
  };

  const markAllRead = async () => {
    await fetch('/api/alerts/notifications/read', { method: 'POST' });
    await loadState();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <SeoHead
        title="Smart Price Alert System – Gold, Oil, Forex, Crypto & Commodities | Daily Life Helper"
        description="Set custom price above, below, and percentage-move alerts across Gold, Silver, Crude Oil, Natural Gas, Forex, Stocks, Crypto, Agriculture, Fuel, and Vegetables with scheduled server checks."
        path="/price-alerts"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Smart Price Alert System · 5-Minute Scheduled Monitor
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Bell className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Real-Time Market &amp; Commodity Price Alerts</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5 tabular-nums">
              Server monitor runs every 5 minutes · Last check:{' '}
              {lastMonitorRunAt ? formatTimestamp(lastMonitorRunAt) : 'Scheduled'} · Email dispatch:{' '}
              {emailConfigured ? 'Active (Resend API)' : 'In-App & Browser Active (RESEND_API_KEY needed for email)'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRequestBrowserPermission}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:border-emerald-500"
            >
              Browser Notifications: {browserPermission}
            </button>
            <button
              type="button"
              onClick={handleCheckNow}
              disabled={checking}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300 disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{checking ? 'Checking Live Feeds...' : 'Run Check Now'}</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/40 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {feedback}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create Alert Form */}
          <form
            onSubmit={handleCreate}
            className="lg:col-span-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Create Price Alert Rule
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Market / Commodity Asset
              </label>
              <select
                value={assetKey}
                onChange={(e) => {
                  const key = e.target.value;
                  setAssetKey(key);
                  const liveVal = currentPrices[key];
                  if (typeof liveVal === 'number') {
                    setTargetValue(String(liveVal));
                  }
                }}
                className="w-full px-3 py-2.5 text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              >
                {assetCatalog.map((a) => (
                  <option key={a.assetKey} value={a.assetKey}>
                    [{a.category}] {a.label} ({a.unit})
                  </option>
                ))}
              </select>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-mono tabular-nums">
                Current Live Reference: {typeof selectedCurrentPrice === 'number' ? formatNumber(selectedCurrentPrice, 2) : 'Unavailable right now'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                  Trigger Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as 'above' | 'below' | 'pct_change')}
                  className="w-full px-3 py-2 text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                >
                  <option value="above">Price Above (&ge;)</option>
                  <option value="below">Price Below (&le;)</option>
                  <option value="pct_change">% Move (&ge; %)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                  {condition === 'pct_change' ? 'Percentage (%)' : 'Target Threshold'}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  required
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <label className="flex items-center gap-2 text-slate-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyBrowser}
                  onChange={(e) => setNotifyBrowser(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>Send In-App &amp; Browser Notification</span>
              </label>

              <label className="flex items-center gap-2 text-slate-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>Send Email Alert {!emailConfigured ? '(requires RESEND_API_KEY)' : ''}</span>
              </label>

              {notifyEmail && (
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="Recipient email address"
                  required={notifyEmail}
                  className="w-full px-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Save Alert Rule</span>
            </button>
          </form>

          {/* Active Rules + Triggered Notifications */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  Active Alert Rules ({alerts.length})
                </h2>
                <button
                  type="button"
                  onClick={() => void loadState()}
                  className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sync</span>
                </button>
              </div>

              {loading ? (
                <div className="text-xs text-slate-500 dark:text-zinc-400">Loading alert rules...</div>
              ) : alerts.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  No active alerts yet. Choose an asset on the left (Gold, Brent Crude, USD/PKR, Bitcoin, Tomato, Petrol) to create your first alert.
                </p>
              ) : (
                <div className="space-y-3">
                  {alerts.map((rule) => (
                    <div
                      key={rule.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">{rule.category}</span>
                          <span className="text-slate-900 dark:text-white font-semibold">{rule.assetLabel}</span>
                          {!rule.active && <span className="text-amber-500">(Paused)</span>}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-zinc-400 font-mono tabular-nums">
                          Condition: {rule.condition === 'pct_change' ? `≥ ${rule.targetValue}% move` : `${rule.condition} ${rule.targetValue} ${rule.unit}`} · Live:{' '}
                          {typeof currentPrices[rule.assetKey] === 'number'
                            ? formatNumber(currentPrices[rule.assetKey], 2)
                            : 'N/A'}
                        </div>
                        {rule.notifyEmail && (
                          <div className="text-[11px] text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            <span>Email: {rule.emailAddress}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void toggleRuleActive(rule)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${
                            rule.active
                              ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                              : 'border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400'
                          }`}
                        >
                          {rule.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteRule(rule.id)}
                          aria-label={`Delete alert ${rule.assetLabel}`}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notification Center */}
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-emerald-500" aria-hidden="true" />
                  <span>Triggered Alert History ({unreadCount} unread)</span>
                </h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void markAllRead()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark All Read</span>
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Triggered alerts appear here automatically every 5 minutes or whenever you click &ldquo;Run Check Now&rdquo;.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 rounded-xl border text-xs ${
                        n.read
                          ? 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                          : 'bg-emerald-500/10 border-emerald-500/40 text-slate-900 dark:text-white'
                      }`}
                    >
                      <div className="font-semibold">{n.message}</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-1 tabular-nums">
                        {formatTimestamp(n.triggeredAt)} · Email: {n.emailSent ? 'Sent' : 'Not dispatched'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
