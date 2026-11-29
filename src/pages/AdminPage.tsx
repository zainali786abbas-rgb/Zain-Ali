import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  CheckCircle2,
  Coins,
  Database,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AdminAnnouncementsMediaTab } from '../components/admin/AdminAnnouncementsMediaTab';
import { AdminAuthScreen } from '../components/admin/AdminAuthScreen';
import { AdminAutomationTab } from '../components/admin/AdminAutomationTab';
import { AdminContentNewsTab } from '../components/admin/AdminContentNewsTab';
import { AdminMarketsAdsSeoTab } from '../components/admin/AdminMarketsAdsSeoTab';
import { AdminOverviewAnalytics } from '../components/admin/AdminOverviewAnalytics';
import { AdminSystemSecurityTab } from '../components/admin/AdminSystemSecurityTab';
import { AdminUsersStaffTab } from '../components/admin/AdminUsersStaffTab';
import type {
  AdminActor,
  AdminModuleTab,
  AdminOverviewPayload,
  AdminPermission,
} from '../components/admin/adminTypes';
import { EASE_OUT_EXPO } from '../components/MotionPrimitives';
import { SeoHead } from '../components/SeoHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useTheme } from '../context/ThemeContext';
import { formatTimestamp } from '../utils/formatters';

interface NavItemDef {
  id: AdminModuleTab;
  perm: AdminPermission;
  label: string;
  group: 'Core' | 'Content & Markets' | 'Users & Support' | 'Platform & Infrastructure';
  icon: typeof Activity;
}

const ADMIN_NAV_ITEMS: NavItemDef[] = [
  { id: 'overview', perm: 'overview', label: 'Dashboard Overview', group: 'Core', icon: Activity },
  { id: 'analytics', perm: 'analytics', label: 'Analytics & Reports', group: 'Core', icon: BarChart3 },
  { id: 'content', perm: 'content', label: 'Content & Articles', group: 'Content & Markets', icon: FileText },
  { id: 'news', perm: 'news', label: 'News Management', group: 'Content & Markets', icon: Newspaper },
  { id: 'markets', perm: 'markets', label: 'Market Control', group: 'Content & Markets', icon: Coins },
  { id: 'announcements', perm: 'announcements', label: 'Announcements', group: 'Content & Markets', icon: Megaphone },
  { id: 'media', perm: 'media', label: 'Media Library', group: 'Content & Markets', icon: ImageIcon },
  { id: 'users', perm: 'users', label: 'Users Directory', group: 'Users & Support', icon: Users },
  { id: 'staff', perm: 'staff', label: 'Admin & Staff RBAC', group: 'Users & Support', icon: UserCog },
  { id: 'support', perm: 'support', label: 'Inbox & Moderation', group: 'Users & Support', icon: Inbox },
  { id: 'ai', perm: 'ai', label: 'AI Assistant', group: 'Platform & Infrastructure', icon: Bot },
  { id: 'automation', perm: 'automation', label: 'Automation & Verification', group: 'Platform & Infrastructure', icon: Sparkles },
  { id: 'integrations', perm: 'integrations', label: 'APIs & Integrations', group: 'Platform & Infrastructure', icon: Server },
  { id: 'structure', perm: 'structure', label: 'Pages & Sections', group: 'Platform & Infrastructure', icon: LayoutGrid },
  { id: 'seo', perm: 'seo', label: 'SEO Center', group: 'Platform & Infrastructure', icon: Search },
  { id: 'ads', perm: 'ads', label: 'Ads & Monetization', group: 'Platform & Infrastructure', icon: TrendingUp },
  { id: 'database', perm: 'database', label: 'Database & Backups', group: 'Platform & Infrastructure', icon: Database },
  { id: 'security', perm: 'security', label: 'Security & Logs', group: 'Platform & Infrastructure', icon: Shield },
  { id: 'settings', perm: 'settings', label: 'Website Settings', group: 'Platform & Infrastructure', icon: Settings },
];

export function AdminPage() {
  const { refreshSiteConfig } = useSiteConfig();
  const { theme, toggleTheme } = useTheme();

  // Memory-only admin Bearer session (never saved to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envManaged, setEnvManaged] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminModuleTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickJump, setQuickJump] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  const showToast = useCallback((ok: boolean, text: string) => {
    setToast({ ok, text });
    window.setTimeout(() => {
      setToast((cur) => (cur?.text === text ? null : cur));
    }, 4000);
  }, []);

  const checkAuthStatus = useCallback(async (token?: string | null) => {
    setAuthChecking(true);
    try {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/admin/auth/status', { headers });
      const data = (await res.json()) as {
        needsSetup?: boolean;
        envManaged?: boolean;
        authenticated?: boolean;
      };
      setNeedsSetup(Boolean(data.needsSetup));
      setEnvManaged(Boolean(data.envManaged));
      if (!data.authenticated && token) {
        setAuthToken(null);
      }
    } catch {
      // ignore network error cleanly
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus(authToken);
  }, [authToken, checkAuthStatus]);

  const loadOverview = useCallback(
    async (token: string) => {
      setLoadingOverview(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          setAuthToken(null);
          setOverview(null);
          return;
        }
        const data = (await res.json()) as AdminOverviewPayload & { error?: string };
        if (data.ok) {
          setOverview(data);
        } else {
          showToast(false, data.error || 'Could not load admin dashboard.');
        }
      } catch {
        showToast(false, 'Network error refreshing dashboard data.');
      } finally {
        setLoadingOverview(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    if (authToken) {
      void loadOverview(authToken);
    }
  }, [authToken, loadOverview]);

  const handleApiCall = useCallback(
    async (url: string, options: RequestInit, successMsg?: string): Promise<boolean> => {
      if (!authToken) return false;
      try {
        const headers: Record<string, string> = {
          Authorization: `Bearer ${authToken}`,
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        };
        const res = await fetch(url, { ...options, headers });
        if (res.status === 401) {
          setAuthToken(null);
          return false;
        }
        const json = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !json.ok) {
          showToast(false, json.error || 'Operation failed.');
          return false;
        }
        await Promise.all([loadOverview(authToken), refreshSiteConfig()]);
        if (successMsg) showToast(true, successMsg);
        return true;
      } catch {
        showToast(false, 'Network error performing administrative action.');
        return false;
      }
    },
    [authToken, loadOverview, refreshSiteConfig, showToast],
  );

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setAuthToken(null);
    setOverview(null);
  };

  const actor: AdminActor | null = overview?.actor ?? null;

  const visibleNavItems = useMemo(() => {
    if (!actor) return [];
    return ADMIN_NAV_ITEMS.filter(
      (item) =>
        actor.role === 'super_admin' ||
        actor.permissions.includes(item.perm) ||
        (item.perm === 'automation' && actor.permissions.includes('integrations')),
    );
  }, [actor]);

  const quickJumpMatches = useMemo(() => {
    const q = quickJump.trim().toLowerCase();
    if (!q) return [];
    return visibleNavItems.filter((n) => n.label.toLowerCase().includes(q)).slice(0, 6);
  }, [quickJump, visibleNavItems]);

  if (!authToken) {
    return (
      <AdminAuthScreen
        authChecking={authChecking}
        needsSetup={needsSetup}
        envManaged={envManaged}
        onAuthenticated={(token) => {
          setNeedsSetup(false);
          setAuthToken(token);
        }}
      />
    );
  }

  const activeNavDef = ADMIN_NAV_ITEMS.find((i) => i.id === activeTab) ?? ADMIN_NAV_ITEMS[0];
  const unreadContactsCount = overview?.contactMessages.filter((m) => m.status === 'unread').length ?? 0;
  const pendingReportsCount = overview?.moderationReports.filter((r) => r.status === 'pending').length ?? 0;
  const triggeredNotifsCount = overview?.notifications.length ?? 0;
  const totalNotifications = unreadContactsCount + pendingReportsCount + triggeredNotifsCount;

  const groupedNav = (['Core', 'Content & Markets', 'Users & Support', 'Platform & Infrastructure'] as const).map(
    (group) => ({
      group,
      items: visibleNavItems.filter((item) => item.group === group),
    }),
  );

  const renderSidebarContent = (mobile = false) => (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-800">
      <div className="h-14 px-3.5 border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
        {(!sidebarCollapsed || mobile) && (
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#22C55E] shrink-0" />
            <span className="font-serif font-bold text-sm text-[#22C55E] truncate">
              Super Admin
            </span>
          </div>
        )}
        {mobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-md text-[#FFFFFF] hover:text-[#22C55E]"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="p-1.5 rounded-md text-[#FFFFFF] hover:text-[#22C55E] mx-auto"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {groupedNav.map(
          ({ group, items }) =>
            items.length > 0 && (
              <div key={group} className="space-y-1">
                {(!sidebarCollapsed || mobile) && (
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#3B82F6]">
                    {group}
                  </div>
                )}
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#15803D] text-[#FFFFFF] font-semibold'
                          : 'text-[#FFFFFF] hover:bg-zinc-900 hover:text-[#22C55E]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!sidebarCollapsed || mobile) && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            ),
        )}
      </nav>

      <div className="p-2.5 border-t border-zinc-800 space-y-1.5">
        <Link
          to="/"
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#FFFFFF] hover:bg-zinc-900 hover:text-[#3B82F6]"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {(!sidebarCollapsed || mobile) && <span>Open Public Website</span>}
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#EF4444] hover:bg-zinc-900"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!sidebarCollapsed || mobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <SeoHead
        title="Super Admin Control Center – ZI Daily Life Helper"
        description="Authorized platform management console."
        path="/admin"
        noIndex
      />

      <div className="min-h-screen flex bg-black text-[#FFFFFF]">
        {/* Desktop Sidebar */}
        <aside className={`hidden lg:block shrink-0 transition-all duration-200 ${sidebarCollapsed ? 'w-16' : 'w-64'}`}>
          <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
              <motion.div
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                className="relative w-64 max-w-[85vw] h-full z-10"
              >
                {renderSidebarContent(true)}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-zinc-950/95 backdrop-blur border-b border-zinc-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-1.5 rounded-md border border-zinc-800 text-[#FFFFFF]"
                aria-label="Open admin menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="text-xs text-[#FFFFFF] truncate">
                <span className="text-[#3B82F6] font-semibold">Admin Console</span>
                <span className="mx-1.5 text-[#FFFFFF]">/</span>
                <span className="font-bold text-[#22C55E]">{activeNavDef.label}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Quick Jump Search */}
              <div className="relative hidden md:block">
                <Search className="w-3.5 h-3.5 text-[#FFFFFF] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={quickJump}
                  onChange={(e) => setQuickJump(e.target.value)}
                  placeholder="Jump to module..."
                  className="w-44 pl-8 pr-3 py-1.5 text-xs rounded-lg bg-zinc-900 border border-zinc-800 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
                />
                {quickJumpMatches.length > 0 && (
                  <div className="absolute right-0 mt-1 w-56 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden z-40">
                    {quickJumpMatches.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(m.id);
                          setQuickJump('');
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-zinc-800 flex items-center justify-between"
                      >
                        <span className="font-medium text-[#FFFFFF]">{m.label}</span>
                        <span className="text-[10px] text-[#3B82F6] font-semibold">{m.group}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Notifications Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-[#FFFFFF] hover:border-[#22C55E]"
                  aria-label="Admin notifications"
                >
                  <Bell className="w-4 h-4" />
                  {totalNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#B91C1C] text-[#FFFFFF] text-[10px] font-mono font-bold flex items-center justify-center">
                      {totalNotifications}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-1.5 w-72 rounded-xl bg-zinc-900 border border-zinc-800 p-3 space-y-2 text-xs z-40">
                    <div className="font-semibold text-[#3B82F6] flex justify-between">
                      <span>Operational Alerts</span>
                      <button type="button" onClick={() => setNotifOpen(false)} className="text-[#FFFFFF] hover:text-[#EF4444]">
                        Close
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('support');
                        setNotifOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg bg-zinc-950 text-[#FFFFFF] hover:border-[#22C55E] border border-transparent"
                    >
                      Unread Inbox Messages: <span className="font-mono font-bold text-[#22C55E]">{unreadContactsCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('support');
                        setNotifOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg bg-zinc-950 text-[#FFFFFF] hover:border-[#EF4444] border border-transparent"
                    >
                      Pending Moderation Reports: <span className="font-mono font-bold text-[#EF4444]">{pendingReportsCount}</span>
                    </button>
                    {(overview?.notifications ?? []).slice(0, 3).map((n) => (
                      <div key={n.id} className="p-2 rounded-lg bg-zinc-950 text-[11px]">
                        <div className="font-semibold text-[#3B82F6]">{n.title}</div>
                        <div className="text-[#FFFFFF] truncate">{n.detail}</div>
                        <div className="font-mono text-[#FFFFFF] mt-0.5">{formatTimestamp(n.triggeredAt)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-[#FFFFFF] hover:border-[#22C55E]"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-[#22C55E]" /> : <Moon className="w-4 h-4 text-[#3B82F6]" />}
              </button>

              {/* Actor Profile Summary */}
              {actor && (
                <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-zinc-800 text-xs">
                  <div className="text-right">
                    <div className="font-semibold text-[#FFFFFF] leading-tight">{actor.name}</div>
                    <div className="text-[10px] font-mono uppercase text-[#22C55E] leading-tight">{actor.role}</div>
                  </div>
                </div>
              )}
            </div>
          </header>

          {/* Toast Status */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                role="status"
                className={`mx-4 sm:mx-6 mt-4 rounded-xl border px-4 py-2.5 text-xs font-medium flex items-center gap-2 bg-zinc-950 ${
                  toast.ok
                    ? 'border-[#22C55E]/50 text-[#22C55E]'
                    : 'border-[#EF4444]/50 text-[#EF4444]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{toast.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Module Viewport */}
          <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
            {!overview ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-28 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <>
                {(activeTab === 'overview' || activeTab === 'analytics') && (
                  <AdminOverviewAnalytics
                    mode={activeTab}
                    data={overview}
                    refreshing={loadingOverview}
                    onRefresh={() => loadOverview(authToken)}
                    onNavigateTab={setActiveTab}
                    onRefreshCaches={() =>
                      handleApiCall('/api/admin/cache/refresh', { method: 'POST' }, 'All server caches refreshed.')
                    }
                    onRunAlerts={() =>
                      handleApiCall('/api/admin/alerts/check', { method: 'POST' }, 'Price alerts evaluated.')
                    }
                    onToggleMaintenance={() =>
                      handleApiCall(
                        '/api/admin/settings',
                        {
                          method: 'PUT',
                          body: JSON.stringify({
                            maintenanceMode: {
                              ...overview.settings.maintenanceMode,
                              enabled: !overview.settings.maintenanceMode.enabled,
                            },
                          }),
                        },
                        overview.settings.maintenanceMode.enabled
                          ? 'Maintenance mode disabled.'
                          : 'Maintenance mode enabled.',
                      )
                    }
                  />
                )}

                {(activeTab === 'content' || activeTab === 'news') && (
                  <AdminContentNewsTab
                    mode={activeTab}
                    articles={overview.cmsArticles}
                    bulletins={overview.bulletins}
                    mediaAssets={overview.mediaAssets}
                    onApiCall={handleApiCall}
                  />
                )}

                {(activeTab === 'markets' || activeTab === 'seo' || activeTab === 'ads') && (
                  <AdminMarketsAdsSeoTab
                    mode={activeTab}
                    marketControls={overview.marketControls}
                    seoConfig={overview.seoConfig}
                    adConfig={overview.adConfig}
                    alerts={overview.alerts}
                    mediaAssets={overview.mediaAssets}
                    onApiCall={handleApiCall}
                  />
                )}

                {(activeTab === 'announcements' || activeTab === 'media') && (
                  <AdminAnnouncementsMediaTab
                    mode={activeTab}
                    announcements={overview.announcements}
                    mediaAssets={overview.mediaAssets}
                    onApiCall={handleApiCall}
                  />
                )}

                {(activeTab === 'users' || activeTab === 'staff' || activeTab === 'support') && actor && (
                  <AdminUsersStaffTab
                    mode={activeTab}
                    actor={actor}
                    users={overview.users}
                    staffAccounts={overview.staffAccounts}
                    contactMessages={overview.contactMessages}
                    moderationReports={overview.moderationReports}
                    onApiCall={handleApiCall}
                  />
                )}

                {(activeTab === 'ai' ||
                  activeTab === 'integrations' ||
                  activeTab === 'structure' ||
                  activeTab === 'database' ||
                  activeTab === 'security' ||
                  activeTab === 'settings') &&
                  actor && (
                    <AdminSystemSecurityTab
                      mode={activeTab}
                      data={overview}
                      actor={actor}
                      authToken={authToken}
                      onApiCall={handleApiCall}
                      onRefresh={() => loadOverview(authToken)}
                      onToast={showToast}
                    />
                  )}

                {activeTab === 'automation' && actor && (
                  <AdminAutomationTab authToken={authToken} onToast={showToast} />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
