import fs from 'fs';
import path from 'path';
import type { AlertTriggerNotification, PriceAlertRule } from '../src/types/index.ts';
import { fetchCurrencyRates, fetchMarketsData } from './dataProviders.ts';

export interface AlertAssetDefinition {
  assetKey: string;
  label: string;
  category: string;
  unit: string;
}

export const ALERTABLE_ASSETS: AlertAssetDefinition[] = [
  { assetKey: 'GC=F', label: 'Gold (International Spot/Futures)', category: 'Gold', unit: 'USD / oz' },
  { assetKey: 'PK_GOLD_24K_TOLA', label: 'Gold 24K per Tola (Pakistan Derived)', category: 'Gold', unit: 'PKR / Tola' },
  { assetKey: 'SI=F', label: 'Silver (International)', category: 'Silver', unit: 'USD / oz' },
  { assetKey: 'BZ=F', label: 'Brent Crude Oil', category: 'Oil', unit: 'USD / bbl' },
  { assetKey: 'CL=F', label: 'WTI Crude Oil', category: 'Oil', unit: 'USD / bbl' },
  { assetKey: 'NG=F', label: 'Natural Gas (Henry Hub)', category: 'Natural Gas', unit: 'USD / MMBtu' },
  { assetKey: 'FX:USD_PKR', label: 'USD / PKR Exchange Rate', category: 'Forex', unit: 'PKR' },
  { assetKey: 'FX:GBP_PKR', label: 'GBP / PKR Exchange Rate', category: 'Forex', unit: 'PKR' },
  { assetKey: 'FX:EUR_USD', label: 'EUR / USD Exchange Rate', category: 'Forex', unit: 'USD' },
  { assetKey: 'FX:USD_AED', label: 'USD / AED Exchange Rate', category: 'Forex', unit: 'AED' },
  { assetKey: 'FX:USD_SAR', label: 'USD / SAR Exchange Rate', category: 'Forex', unit: 'SAR' },
  { assetKey: '^GSPC', label: 'S&P 500 Index', category: 'Stocks', unit: 'Index pts' },
  { assetKey: '^IXIC', label: 'NASDAQ Composite', category: 'Stocks', unit: 'Index pts' },
  { assetKey: 'KSE100.KA', label: 'PSX KSE-100 Index', category: 'Stocks', unit: 'Index pts' },
  { assetKey: 'BTC-USD', label: 'Bitcoin (BTC)', category: 'Cryptocurrency', unit: 'USD' },
  { assetKey: 'ETH-USD', label: 'Ethereum (ETH)', category: 'Cryptocurrency', unit: 'USD' },
  { assetKey: 'ZW=F', label: 'Wheat Futures (CBOT)', category: 'Agriculture', unit: 'US cents / bu' },
  { assetKey: 'ZR=F', label: 'Rough Rice Futures', category: 'Agriculture', unit: 'USD / cwt' },
  { assetKey: 'HG=F', label: 'Copper Futures', category: 'Industrial Metals', unit: 'USD / lb' },
  { assetKey: 'FUEL:pk-petrol', label: 'Pakistan Petrol (PSO Euro 5)', category: 'Fuel', unit: 'PKR / Ltr' },
  { assetKey: 'FUEL:pk-diesel', label: 'Pakistan High-Speed Diesel (PSO)', category: 'Fuel', unit: 'PKR / Ltr' },
  { assetKey: 'PRODUCE:tomato', label: 'Tomato Wholesale (AMIS Lahore)', category: 'Vegetables', unit: 'PKR / Kg est.' },
  { assetKey: 'PRODUCE:potato', label: 'Potato Wholesale (AMIS Lahore)', category: 'Vegetables', unit: 'PKR / Kg est.' },
  { assetKey: 'PRODUCE:onion', label: 'Onion Wholesale (AMIS Lahore)', category: 'Vegetables', unit: 'PKR / Kg est.' },
];

interface AlertStoreFile {
  alerts: PriceAlertRule[];
  notifications: AlertTriggerNotification[];
  lastMonitorRunAt: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'price-alerts.json');

let monitorTimer: ReturnType<typeof setInterval> | null = null;

function ensureStoreFile(): AlertStoreFile {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid alert store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const init: AlertStoreFile = { alerts: [], notifications: [], lastMonitorRunAt: null };
    fs.writeFileSync(STORE_PATH, JSON.stringify(init, null, 2), 'utf8');
    return init;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as Partial<AlertStoreFile>;
    return {
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      lastMonitorRunAt: typeof parsed.lastMonitorRunAt === 'string' ? parsed.lastMonitorRunAt : null,
    };
  } catch {
    return { alerts: [], notifications: [], lastMonitorRunAt: null };
  }
}

function saveStoreFile(store: AlertStoreFile) {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) return;
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export async function getCurrentAssetPrices(): Promise<Record<string, number>> {
  const [markets, fx] = await Promise.all([fetchMarketsData(), fetchCurrencyRates('USD')]);
  const map: Record<string, number> = {};

  for (const q of markets.quotes) {
    if (q.price !== null) map[q.symbol] = q.price;
  }
  if (markets.pakistanBullion?.perTola24k) {
    map['PK_GOLD_24K_TOLA'] = markets.pakistanBullion.perTola24k;
  }
  if (fx.rates['PKR']) map['FX:USD_PKR'] = Number(fx.rates['PKR'].toFixed(2));
  if (fx.rates['PKR'] && fx.rates['GBP']) map['FX:GBP_PKR'] = Number((fx.rates['PKR'] / fx.rates['GBP']).toFixed(2));
  if (fx.rates['EUR']) map['FX:EUR_USD'] = Number((1 / fx.rates['EUR']).toFixed(4));
  if (fx.rates['AED']) map['FX:USD_AED'] = Number(fx.rates['AED'].toFixed(4));
  if (fx.rates['SAR']) map['FX:USD_SAR'] = Number(fx.rates['SAR'].toFixed(4));

  for (const f of markets.fuelPakistan ?? []) {
    if (f.price !== null) map[`FUEL:${f.id}`] = f.price;
  }
  for (const v of markets.produceSnapshot?.vegetables ?? []) {
    if (v.perKgEstimate !== null) map[`PRODUCE:${v.id}`] = v.perKgEstimate;
  }
  for (const fr of markets.produceSnapshot?.fruits ?? []) {
    if (fr.perKgEstimate !== null) map[`PRODUCE:${fr.id}`] = fr.perKgEstimate;
  }
  return map;
}

async function sendAlertEmailIfConfigured(alert: PriceAlertRule, notif: AlertTriggerNotification): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const recipient = alert.emailAddress?.trim();
  if (!resendKey || !alert.notifyEmail || !recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(recipient)) {
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || 'Daily Life Helper Alerts <onboarding@resend.dev>',
        to: [recipient],
        subject: `[Price Alert] ${alert.assetLabel} reached ${notif.observedValue} ${alert.unit}`,
        text: `${notif.message}\n\nTriggered at: ${notif.triggeredAt}\nRule: ${alert.condition} ${alert.targetValue} (${alert.unit})\n\n— Daily Life Helper Smart Price Alert System`,
      }),
      signal: AbortSignal.timeout(7000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function runScheduledAlertCheck(): Promise<{
  checked: number;
  newlyTriggered: AlertTriggerNotification[];
  lastMonitorRunAt: string;
}> {
  const prices = await getCurrentAssetPrices();
  const snapshotStore = ensureStoreFile();
  const nowIso = new Date().toISOString();
  const newlyTriggered: AlertTriggerNotification[] = [];
  const emailPayloads: Array<{ alert: PriceAlertRule; notif: AlertTriggerNotification }> = [];

  for (const alert of snapshotStore.alerts) {
    if (!alert.active) continue;
    const current = prices[alert.assetKey];
    if (typeof current !== 'number' || !Number.isFinite(current)) continue;

    alert.lastCheckedAt = nowIso;
    alert.lastObservedValue = current;

    let hit = false;
    if (alert.condition === 'above' && current >= alert.targetValue) {
      hit = true;
    } else if (alert.condition === 'below' && current <= alert.targetValue) {
      hit = true;
    } else if (alert.condition === 'pct_change' && alert.baselineValue && alert.baselineValue > 0) {
      const pctMove = Math.abs(((current - alert.baselineValue) / alert.baselineValue) * 100);
      if (pctMove >= alert.targetValue) hit = true;
    }

    if (hit) {
      const recentCutoff = Date.now() - 30 * 60 * 1000;
      const alreadyFiredRecently =
        alert.lastTriggeredAt && new Date(alert.lastTriggeredAt).getTime() > recentCutoff;
      if (!alreadyFiredRecently) {
        alert.triggeredCount += 1;
        alert.lastTriggeredAt = nowIso;

        const message =
          alert.condition === 'pct_change'
            ? `${alert.assetLabel} moved ≥ ${alert.targetValue}% from ${alert.baselineValue} to ${current} ${alert.unit}.`
            : `${alert.assetLabel} reached ${current} ${alert.unit} (target ${alert.condition} ${alert.targetValue}).`;

        const notif: AlertTriggerNotification = {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          alertId: alert.id,
          assetLabel: alert.assetLabel,
          message,
          observedValue: current,
          targetValue: alert.targetValue,
          condition: alert.condition,
          triggeredAt: nowIso,
          read: false,
        };
        emailPayloads.push({ alert, notif });
        newlyTriggered.push(notif);
      }
    }
  }

  for (const item of emailPayloads) {
    item.notif.emailSent = await sendAlertEmailIfConfigured(item.alert, item.notif);
  }

  // Re-read latest store before saving so concurrent POST/DELETE operations are preserved
  const latestStore = ensureStoreFile();
  const updatedById = new Map(snapshotStore.alerts.map((a) => [a.id, a]));
  latestStore.alerts = latestStore.alerts.map((existing) => {
    const checkedCopy = updatedById.get(existing.id);
    if (!checkedCopy) return existing;
    return {
      ...existing,
      lastCheckedAt: checkedCopy.lastCheckedAt ?? existing.lastCheckedAt,
      lastObservedValue: checkedCopy.lastObservedValue ?? existing.lastObservedValue,
      triggeredCount: Math.max(existing.triggeredCount, checkedCopy.triggeredCount),
      lastTriggeredAt: checkedCopy.lastTriggeredAt ?? existing.lastTriggeredAt,
    };
  });
  latestStore.notifications = [...newlyTriggered, ...latestStore.notifications].slice(0, 100);
  latestStore.lastMonitorRunAt = nowIso;
  saveStoreFile(latestStore);

  return {
    checked: latestStore.alerts.filter((a) => a.active).length,
    newlyTriggered,
    lastMonitorRunAt: nowIso,
  };
}

export async function listAlertsState() {
  const store = ensureStoreFile();
  const prices = await getCurrentAssetPrices();
  return {
    alerts: store.alerts,
    notifications: store.notifications,
    lastMonitorRunAt: store.lastMonitorRunAt,
    currentPrices: prices,
    emailConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    monitorIntervalSeconds: 300,
    assetCatalog: ALERTABLE_ASSETS,
  };
}

export async function createPriceAlert(input: {
  assetKey: string;
  condition: 'above' | 'below' | 'pct_change';
  targetValue: number;
  notifyBrowser?: boolean;
  notifyEmail?: boolean;
  emailAddress?: string;
}): Promise<PriceAlertRule> {
  const def = ALERTABLE_ASSETS.find((a) => a.assetKey === input.assetKey);
  if (!def) throw new Error('Unsupported market asset selected.');
  if (!['above', 'below', 'pct_change'].includes(input.condition)) {
    throw new Error('Invalid alert condition.');
  }
  if (!Number.isFinite(input.targetValue) || input.targetValue <= 0) {
    throw new Error('Target value must be a positive number.');
  }
  const cleanedEmail = input.emailAddress ? input.emailAddress.trim().slice(0, 140) : '';
  if (input.notifyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanedEmail)) {
    throw new Error('Please enter a valid email address for email notifications.');
  }

  const existingStore = ensureStoreFile();
  if (existingStore.alerts.length >= 100) {
    throw new Error('Maximum limit of 100 saved price alerts reached. Remove an existing alert first.');
  }

  const prices = await getCurrentAssetPrices();
  const baseline = prices[def.assetKey] ?? null;

  const store = ensureStoreFile();
  const rule: PriceAlertRule = {
    id: `alt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    assetKey: def.assetKey,
    assetLabel: def.label,
    category: def.category,
    unit: def.unit,
    condition: input.condition,
    targetValue: Number(input.targetValue),
    baselineValue: baseline,
    notifyBrowser: Boolean(input.notifyBrowser),
    notifyEmail: Boolean(input.notifyEmail),
    emailAddress: cleanedEmail || undefined,
    active: true,
    createdAt: new Date().toISOString(),
    lastObservedValue: baseline,
    triggeredCount: 0,
  };

  store.alerts.unshift(rule);
  saveStoreFile(store);
  return rule;
}

export function updatePriceAlert(
  id: string,
  patch: { active?: boolean; targetValue?: number; condition?: 'above' | 'below' | 'pct_change' },
): PriceAlertRule | null {
  const store = ensureStoreFile();
  const target = store.alerts.find((a) => a.id === id);
  if (!target) return null;
  if (typeof patch.active === 'boolean') target.active = patch.active;
  if (typeof patch.targetValue === 'number' && Number.isFinite(patch.targetValue) && patch.targetValue > 0) {
    target.targetValue = patch.targetValue;
  }
  if (patch.condition && ['above', 'below', 'pct_change'].includes(patch.condition)) {
    target.condition = patch.condition;
  }
  saveStoreFile(store);
  return target;
}

export function deletePriceAlert(id: string): boolean {
  const store = ensureStoreFile();
  const before = store.alerts.length;
  store.alerts = store.alerts.filter((a) => a.id !== id);
  saveStoreFile(store);
  return store.alerts.length < before;
}

export function markNotificationsRead(): void {
  const store = ensureStoreFile();
  for (const n of store.notifications) n.read = true;
  saveStoreFile(store);
}

export function startBackgroundAlertMonitor(): void {
  if (monitorTimer) return;
  monitorTimer = setInterval(() => {
    void runScheduledAlertCheck().catch(() => {
      // Non-fatal scheduled check error
    });
  }, 5 * 60 * 1000);
}
