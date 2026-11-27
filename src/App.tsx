import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CityProvider } from './context/CityContext';
import { PersonalStoreProvider } from './context/PersonalStoreContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { AgriculturePage } from './pages/AgriculturePage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { CategoryHubPage } from './pages/CategoryHubPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { EducationHubPage } from './pages/EducationHubPage';
import { EmergenciesPage } from './pages/EmergenciesPage';
import { EntertainmentPage } from './pages/EntertainmentPage';
import { EventsPage } from './pages/EventsPage';
import { FlightTrackerPage } from './pages/FlightTrackerPage';
import { FuelExplorerPage } from './pages/FuelExplorerPage';
import { HomePage } from './pages/HomePage';
import { InfographicsPage } from './pages/InfographicsPage';
import { IntelligenceFeedPage } from './pages/IntelligenceFeedPage';
import { JobsPage } from './pages/JobsPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { MarketDetailPage } from './pages/MarketDetailPage';
import { MarketsPage } from './pages/MarketsPage';
import { NewsPage } from './pages/NewsPage';
import { PlannerPage } from './pages/PlannerPage';
import { PriceAlertsPage } from './pages/PriceAlertsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { PropertyExplorerPage } from './pages/PropertyExplorerPage';
import { SearchPage } from './pages/SearchPage';
import { ShippingTrackerPage } from './pages/ShippingTrackerPage';
import { SportsPage } from './pages/SportsPage';
import { TechnologyHubPage } from './pages/TechnologyHubPage';
import { ToolsPage } from './pages/ToolsPage';
import { TrendingPage } from './pages/TrendingPage';
import { WeatherPage } from './pages/WeatherPage';
import { WorldExplorerPage } from './pages/WorldExplorerPage';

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

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <PersonalStoreProvider>
          <CityProvider>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-white">
              <Header />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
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
                  <Route path="/travel" element={<CategoryHubPage hubId="travel" />} />
                  <Route path="/articles" element={<ArticlesPage />} />
                  <Route path="/articles/:slug" element={<ArticleDetailPage />} />
                  <Route path="/tools" element={<ToolsPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </CityProvider>
        </PersonalStoreProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
