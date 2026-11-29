import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Lock, Megaphone, ShieldCheck, Wrench } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PageTransition } from './components/MotionPrimitives';
import { ScopedAnnouncementBanner } from './components/ScopedAnnouncementBanner';
import { CityProvider } from './context/CityContext';
import { PersonalStoreProvider } from './context/PersonalStoreContext';
import { SiteConfigProvider, trackPlatformEvent, useSiteConfig } from './context/SiteConfigContext';
import { ThemeProvider } from './context/ThemeContext';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const AgriculturePage = lazy(() => import('./pages/AgriculturePage').then((m) => ({ default: m.AgriculturePage })));
const AiAssistantPage = lazy(() => import('./pages/AiAssistantPage').then((m) => ({ default: m.AiAssistantPage })));
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage })));
const ArticlesPage = lazy(() => import('./pages/ArticlesPage').then((m) => ({ default: m.ArticlesPage })));
const CategoryHubPage = lazy(() => import('./pages/CategoryHubPage').then((m) => ({ default: m.CategoryHubPage })));
const CompaniesPage = lazy(() => import('./pages/CompaniesPage').then((m) => ({ default: m.CompaniesPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const EducationHubPage = lazy(() => import('./pages/EducationHubPage').then((m) => ({ default: m.EducationHubPage })));
const EmergenciesPage = lazy(() => import('./pages/EmergenciesPage').then((m) => ({ default: m.EmergenciesPage })));
const EntertainmentPage = lazy(() => import('./pages/EntertainmentPage').then((m) => ({ default: m.EntertainmentPage })));
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })));
const FlightTrackerPage = lazy(() => import('./pages/FlightTrackerPage').then((m) => ({ default: m.FlightTrackerPage })));
const FuelExplorerPage = lazy(() => import('./pages/FuelExplorerPage').then((m) => ({ default: m.FuelExplorerPage })));
const InfographicsPage = lazy(() => import('./pages/InfographicsPage').then((m) => ({ default: m.InfographicsPage })));
const IntelligenceFeedPage = lazy(() => import('./pages/IntelligenceFeedPage').then((m) => ({ default: m.IntelligenceFeedPage })));
const JobsPage = lazy(() => import('./pages/JobsPage').then((m) => ({ default: m.JobsPage })));
const KnowledgePage = lazy(() => import('./pages/KnowledgePage').then((m) => ({ default: m.KnowledgePage })));
const MarketDetailPage = lazy(() => import('./pages/MarketDetailPage').then((m) => ({ default: m.MarketDetailPage })));
const MarketsPage = lazy(() => import('./pages/MarketsPage').then((m) => ({ default: m.MarketsPage })));
const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const PlannerPage = lazy(() => import('./pages/PlannerPage').then((m) => ({ default: m.PlannerPage })));
const PriceAlertsPage = lazy(() => import('./pages/PriceAlertsPage').then((m) => ({ default: m.PriceAlertsPage })));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const PropertyExplorerPage = lazy(() => import('./pages/PropertyExplorerPage').then((m) => ({ default: m.PropertyExplorerPage })));
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const ShippingTrackerPage = lazy(() => import('./pages/ShippingTrackerPage').then((m) => ({ default: m.ShippingTrackerPage })));
const SportsPage = lazy(() => import('./pages/SportsPage').then((m) => ({ default: m.SportsPage })));
const TechnologyHubPage = lazy(() => import('./pages/TechnologyHubPage').then((m) => ({ default: m.TechnologyHubPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const TravelExplorerPage = lazy(() => import('./pages/TravelExplorerPage').then((m) => ({ default: m.TravelExplorerPage })));
const TrendingPage = lazy(() => import('./pages/TrendingPage').then((m) => ({ default: m.TrendingPage })));
const WeatherPage = lazy(() => import('./pages/WeatherPage').then((m) => ({ default: m.WeatherPage })));
const WorldExplorerPage = lazy(() => import('./pages/WorldExplorerPage').then((m) => ({ default: m.WorldExplorerPage })));

function PageLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="h-8 w-64 rounded-lg bg-zinc-900 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-44 rounded-xl bg-zinc-900 animate-pulse" />
        <div className="h-44 rounded-xl bg-zinc-900 animate-pulse" />
        <div className="h-44 rounded-xl bg-zinc-900 animate-pulse" />
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function PageViewTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    trackPlatformEvent({ path: pathname });
  }, [pathname]);
  return null;
}

function isSafeBannerHref(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function GlobalAnnouncementBanner() {
  const { pathname } = useLocation();
  const { siteConfig } = useSiteConfig();
  const { announcement } = siteConfig;

  if (pathname.startsWith('/admin')) return null;

  const toneClasses =
    announcement.tone === 'warning'
      ? 'bg-zinc-950 border-[#EF4444]/50 text-[#FFFFFF]'
      : announcement.tone === 'info'
        ? 'bg-zinc-950 border-[#3B82F6]/50 text-[#FFFFFF]'
        : 'bg-zinc-950 border-[#22C55E]/50 text-[#FFFFFF]';

  const toneAccent =
    announcement.tone === 'warning'
      ? 'text-[#EF4444]'
      : announcement.tone === 'info'
        ? 'text-[#3B82F6]'
        : 'text-[#22C55E]';

  const linkSafe = isSafeBannerHref(announcement.linkUrl);
  const trimmedLink = announcement.linkUrl.trim();
  const linkLabel = announcement.linkLabel.trim() || 'Learn More';

  return (
    <>
      {announcement.enabled && announcement.text.trim() && (
        <div role="region" aria-label="Site announcement" className={`border-b px-4 py-2.5 text-xs sm:text-sm ${toneClasses}`}>
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#FFFFFF]">
              <Megaphone className={`w-3.5 h-3.5 shrink-0 ${toneAccent}`} aria-hidden="true" />
              <span>{announcement.text}</span>
            </span>
            {linkSafe && (
              trimmedLink.startsWith('/') ? (
                <Link to={trimmedLink} className={`font-semibold underline underline-offset-4 hover:opacity-85 shrink-0 ${toneAccent}`}>
                  {linkLabel} &rarr;
                </Link>
              ) : (
                <a
                  href={trimmedLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold underline underline-offset-4 hover:opacity-85 shrink-0 ${toneAccent}`}
                >
                  {linkLabel} &rarr;
                </a>
              )
            )}
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 empty:hidden">
        <ScopedAnnouncementBanner section="global" />
      </div>
    </>
  );
}

function MaintenanceNotice({ siteTitle, message, contactEmail, contactPhone, privateMode }: {
  siteTitle: string;
  message: string;
  contactEmail: string;
  contactPhone: string;
  privateMode?: boolean;
}) {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 sm:p-10 space-y-5 shadow-xl">
        <div className="w-12 h-12 mx-auto rounded-xl bg-zinc-950 border border-[#EF4444]/40 flex items-center justify-center text-[#EF4444]">
          {privateMode ? <Lock className="w-6 h-6" aria-hidden="true" /> : <Wrench className="w-6 h-6" aria-hidden="true" />}
        </div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#3B82F6]">
          {siteTitle} · {privateMode ? 'Private Access' : 'Scheduled Maintenance'}
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#EF4444]">
          {privateMode ? 'Website Temporarily Private' : 'Platform Maintenance in Progress'}
        </h1>
        <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed max-w-xl mx-auto">
          {privateMode
            ? 'Public access to this website is currently paused by the Super Administrator. Authorized administrators may sign in below.'
            : message}
        </p>
        <div className="pt-2 text-xs text-[#FFFFFF] flex flex-wrap items-center justify-center gap-4">
          {contactEmail && (
            <a href={`mailto:${contactEmail}`} className="text-[#FFFFFF] hover:text-[#22C55E] transition-colors">
              {contactEmail}
            </a>
          )}
          {contactPhone && (
            <a href={`tel:${contactPhone}`} className="text-[#FFFFFF] hover:text-[#22C55E] transition-colors tabular-nums">
              {contactPhone}
            </a>
          )}
        </div>
        <div className="pt-4 border-t border-zinc-800">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-950 text-[#FFFFFF] hover:border-[#22C55E] border border-zinc-700 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
            <span>Admin Sign In</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function AnimatedRoutes() {
  const { pathname } = useLocation();
  const { siteConfig } = useSiteConfig();

  if ((siteConfig.maintenanceMode.enabled || siteConfig.publicVisibility === false) && pathname !== '/admin') {
    return (
      <MaintenanceNotice
        siteTitle={siteConfig.siteTitle}
        message={siteConfig.maintenanceMode.message}
        contactEmail={siteConfig.contactEmail}
        contactPhone={siteConfig.contactPhone}
        privateMode={siteConfig.publicVisibility === false}
      />
    );
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <PageTransition key={pathname}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/feed" element={<IntelligenceFeedPage />} />
          <Route path="/ai-assistant" element={<AiAssistantPage />} />
          <Route path="/world-explorer" element={<WorldExplorerPage />} />
          <Route path="/price-alerts" element={<PriceAlertsPage />} />
          <Route path="/knowledge" element={<KnowledgePage />} />
          <Route path="/infographics" element={<InfographicsPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/flights" element={<FlightTrackerPage />} />
          <Route path="/shipping" element={<ShippingTrackerPage />} />
          <Route path="/fuel-prices" element={<FuelExplorerPage />} />
          <Route path="/agriculture" element={<AgriculturePage />} />
          <Route path="/property" element={<PropertyExplorerPage />} />
          <Route path="/weather" element={<WeatherPage />} />
          <Route path="/markets" element={<MarketsPage />} />
          <Route path="/markets/:slug" element={<MarketDetailPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/trending" element={<TrendingPage />} />
          <Route path="/emergencies" element={<EmergenciesPage />} />
          <Route path="/sports" element={<SportsPage />} />
          <Route path="/entertainment" element={<EntertainmentPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/business" element={<CategoryHubPage hubId="business" />} />
          <Route path="/technology" element={<TechnologyHubPage />} />
          <Route path="/education" element={<EducationHubPage />} />
          <Route path="/travel" element={<TravelExplorerPage />} />
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/articles/:slug" element={<ArticleDetailPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </PageTransition>
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SiteConfigProvider>
          <ThemeProvider>
            <PersonalStoreProvider>
              <CityProvider>
                <ScrollToTop />
                <PageViewTracker />
                <div className="min-h-screen flex flex-col bg-black text-[#FFFFFF]">
                  <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#15803D] focus:text-[#FFFFFF] focus:text-xs focus:font-semibold focus:outline-none"
                  >
                    Skip to main content
                  </a>
                  <Header />
                  <GlobalAnnouncementBanner />
                  <main id="main-content" className="flex-1">
                    <AnimatedRoutes />
                  </main>
                  <Footer />
                </div>
              </CityProvider>
            </PersonalStoreProvider>
          </ThemeProvider>
        </SiteConfigProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
