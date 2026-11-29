import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Info,
  MapPin,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCity } from '../context/CityContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useTheme } from '../context/ThemeContext';
import { BrandLogo } from './BrandLogo';
import { CitySelectorModal } from './CitySelectorModal';
import { EASE_OUT_EXPO } from './MotionPrimitives';

const PROTECTED_ROUTES = new Set(['/', '/admin', '/privacy', '/terms']);

interface NavLinkItem {
  label: string;
  to: string;
  icon?: LucideIcon;
}

const PRIMARY_LINKS: NavLinkItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Weather', to: '/weather' },
  { label: 'Markets', to: '/markets' },
  { label: 'News', to: '/news' },
  { label: 'AI Assistant', to: '/ai-assistant' },
  { label: 'About Us', to: '/about', icon: Info },
  { label: 'Privacy Policy', to: '/privacy', icon: ShieldCheck },
];

const EXPLORE_GROUPS: Array<{ title: string; links: NavLinkItem[] }> = [
  {
    title: 'Intelligence & World',
    links: [
      { label: 'My Intelligence Feed', to: '/feed' },
      { label: 'Interactive World Explorer', to: '/world-explorer' },
      { label: 'Knowledge & Daily Quiz', to: '/knowledge' },
      { label: 'Daily Infographics', to: '/infographics' },
      { label: 'Global Events & Calendar', to: '/events' },
    ],
  },
  {
    title: 'Trackers & Markets',
    links: [
      { label: 'Smart Price Alerts', to: '/price-alerts' },
      { label: 'Live Flight Tracker', to: '/flights' },
      { label: 'Shipping & Cargo Ports', to: '/shipping' },
      { label: 'Fuel Price Explorer', to: '/fuel-prices' },
      { label: 'Agriculture & Food', to: '/agriculture' },
      { label: 'Property & Real Estate', to: '/property' },
    ],
  },
  {
    title: 'Live Centers & Workspace',
    links: [
      { label: 'Personal Daily Planner', to: '/planner' },
      { label: 'My Personal Dashboard', to: '/dashboard' },
      { label: 'Trending Worldwide', to: '/trending' },
      { label: 'Cricket & Sports', to: '/sports' },
      { label: 'Jobs & Career Portals', to: '/jobs' },
      { label: 'Company Profiles', to: '/companies' },
      { label: 'Accidents & Emergencies', to: '/emergencies' },
    ],
  },
  {
    title: 'Knowledge, Tools & More',
    links: [
      { label: 'Articles Hub', to: '/articles' },
      { label: '24 Daily Calculators & Tools', to: '/tools' },
      { label: 'Technology & AI Hub', to: '/technology' },
      { label: 'Education & Scholarships', to: '/education' },
      { label: 'Business & Economy', to: '/business' },
      { label: 'Travel & Lifestyle', to: '/travel' },
      { label: 'Celebrity & Entertainment', to: '/entertainment' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Admin Panel', to: '/admin' },
    ],
  },
];

export function Header() {
  const { selectedCity } = useCity();
  const { siteConfig } = useSiteConfig();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    fetch('/api/alerts')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.notifications)) {
          setUnreadAlerts(d.notifications.filter((n: { read?: boolean }) => !n.read).length);
        }
      })
      .catch(() => {});
  }, []);

  const hiddenSet = new Set(
    (siteConfig.hiddenNavLinks || []).filter((p) => !PROTECTED_ROUTES.has(p)),
  );
  const visiblePrimaryLinks = PRIMARY_LINKS.filter((l) => !hiddenSet.has(l.to));
  const visibleExploreGroups = EXPLORE_GROUPS.map((g) => ({
    ...g,
    links: g.links.filter((l) => !hiddenSet.has(l.to)),
  })).filter((g) => g.links.length > 0);
  const allExploreLinks = visibleExploreGroups.flatMap((g) => g.links);

  return (
    <>
      <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 xl:gap-4">
          {/* Zone 1: ZI Daily Life Helper Logo */}
          <Link
            to="/"
            aria-label="ZI Daily Life Helper Home"
            className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#22C55E] rounded-md"
          >
            <BrandLogo size="md" />
          </Link>

          {/* Zone 2: Clean Single-Line Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-3 xl:gap-4 text-xs xl:text-sm font-medium text-[#FFFFFF]"
          >
            {visiblePrimaryLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                      isActive
                        ? 'text-[#22C55E] border-[#22C55E] font-bold'
                        : 'text-[#FFFFFF] border-transparent hover:text-[#3B82F6] hover:border-[#3B82F6]'
                    }`
                  }
                >
                  {Icon && <Icon className="w-3.5 h-3.5 text-[#22C55E] shrink-0" aria-hidden="true" />}
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                aria-expanded={dropdownOpen}
                className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1 text-[#FFFFFF] hover:text-[#3B82F6] transition-colors"
              >
                <span>Explore</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    className="absolute right-0 mt-2 w-[640px] max-w-[90vw] rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-4 z-50 grid grid-cols-2 sm:grid-cols-4 gap-4 max-h-[78vh] overflow-y-auto origin-top-right"
                  >
                    {visibleExploreGroups.map((grp) => (
                      <div key={grp.title} className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#3B82F6] px-2">
                          {grp.title}
                        </div>
                        <div className="space-y-0.5">
                          {grp.links.map((cat) => (
                            <Link
                              key={cat.to}
                              to={cat.to}
                              onClick={() => setDropdownOpen(false)}
                              className="block px-2 py-1.5 rounded-md text-xs text-[#FFFFFF] hover:bg-zinc-800 hover:text-[#22C55E] transition-colors"
                            >
                              {cat.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Zone 3: Theme, Alerts, Country/City & Search */}
          <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
            <motion.button
              type="button"
              onClick={toggleTheme}
              whileTap={{ scale: 0.92 }}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Theme: ${theme === 'dark' ? 'Dark' : 'Light'}`}
              className="p-2 rounded-lg text-[#FFFFFF] bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/60 transition-colors shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -45, scale: 0.75, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 45, scale: 0.75, opacity: 0 }}
                    transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                    className="block"
                  >
                    <Sun className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 45, scale: 0.75, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -45, scale: 0.75, opacity: 0 }}
                    transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                    className="block"
                  >
                    <Moon className="w-4 h-4 text-[#3B82F6]" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <Link
              to="/price-alerts"
              aria-label="Price Alerts & Notifications"
              title="Smart Price Alerts"
              className="relative p-2 rounded-lg text-[#FFFFFF] bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/60 transition-colors shrink-0"
            >
              <Bell className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
              <AnimatePresence>
                {unreadAlerts > 0 && (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#B91C1C] text-[#FFFFFF] text-[10px] font-bold flex items-center justify-center tabular-nums"
                  >
                    {unreadAlerts}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-[#FFFFFF] bg-zinc-900 border border-zinc-800 hover:border-[#22C55E]/60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Change selected country & city"
            >
              <MapPin className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
              <span className="max-w-[90px] xl:max-w-[110px] truncate">{selectedCity.name}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/search')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 rounded-lg text-[#FFFFFF] hover:bg-zinc-900"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="lg:hidden border-t border-zinc-800 bg-zinc-950 px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCityModalOpen(true);
                }}
                className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[#FFFFFF] bg-zinc-900 border border-zinc-800 rounded-lg w-full"
              >
                <MapPin className="w-4 h-4 text-[#22C55E]" />
                <span>Location: {selectedCity.name}, {selectedCity.country}</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                {[...visiblePrimaryLinks, ...allExploreLinks].map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#FFFFFF] hover:bg-zinc-900 hover:text-[#22C55E] transition-colors"
                    >
                      {Icon && <Icon className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" aria-hidden="true" />}
                      <span className="truncate">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <CitySelectorModal isOpen={cityModalOpen} onClose={() => setCityModalOpen(false)} />
    </>
  );
}
