import { ARTICLES } from '../data/articles';
import { OFFICIAL_CAREER_PORTALS } from '../data/careerPortals';
import { FEATURED_CITIES } from '../data/cities';
import { COMPANY_PROFILES } from '../data/companies';
import { BUSINESS_GUIDES, EDUCATION_GUIDES, TECH_GUIDES, TRAVEL_GUIDES } from '../data/guides';
import { MARKET_CATEGORIES } from '../data/marketCategories';

export interface GlobalSearchResult {
  id: string;
  title: string;
  description: string;
  category:
    | 'Articles'
    | 'Companies'
    | 'Career Portals'
    | 'Tools'
    | 'Weather Cities'
    | 'Markets'
    | 'Business'
    | 'Technology'
    | 'Education'
    | 'Travel'
    | 'Pages';
  region: string;
  path: string;
}

export const TOOLS_INDEX = [
  { id: 'standard-calc', name: 'Standard Calculator', desc: 'Everyday arithmetic calculations with history' },
  { id: 'scientific-calc', name: 'Scientific Calculator', desc: 'Trigonometry, logarithms, powers, and constants' },
  { id: 'currency-conv', name: 'Currency Converter', desc: 'Live exchange conversion across 150+ currencies' },
  { id: 'age-calc', name: 'Age Calculator', desc: 'Exact years, months, days, and next birthday' },
  { id: 'date-diff', name: 'Date Difference Calculator', desc: 'Days, weeks, and business days between two dates' },
  { id: 'percentage-calc', name: 'Percentage Calculator', desc: 'Percent of value, share, and percentage change' },
  { id: 'discount-calc', name: 'Discount Calculator', desc: 'Final sale price, savings, and optional tax' },
  { id: 'temp-conv', name: 'Temperature Converter', desc: 'Convert Celsius, Fahrenheit, and Kelvin' },
  { id: 'length-conv', name: 'Length Converter', desc: 'Convert mm, cm, m, km, inches, feet, yards, miles' },
  { id: 'weight-conv', name: 'Weight Converter', desc: 'Convert mg, g, kg, tonnes, ounces, pounds, and tola' },
  { id: 'unit-conv', name: 'Area, Volume & Speed Converter', desc: 'Convert square meters, acres, liters, km/h, and data units' },
  { id: 'timezone-conv', name: 'Time Zone Converter', desc: 'Convert meeting times across global cities' },
  { id: 'world-clock', name: 'World Clock', desc: 'Live ticking local times for major international cities' },
  { id: 'word-counter', name: 'Word Counter', desc: 'Count words, sentences, paragraphs, and reading time' },
  { id: 'char-counter', name: 'Character Counter', desc: 'Count characters with and without spaces for SEO & posts' },
  { id: 'bmi-calc', name: 'BMI Calculator', desc: 'Body Mass Index calculation with WHO range label' },
  { id: 'loan-calc', name: 'Loan / EMI Calculator', desc: 'Monthly installment, total interest, and payoff total' },
  { id: 'simple-interest', name: 'Simple Interest Calculator', desc: 'Principal, interest earned, and total maturity value' },
  { id: 'compound-interest', name: 'Compound Interest Calculator', desc: 'Compounded returns by monthly, quarterly, or annual schedule' },
  { id: 'time-calc', name: 'Time Duration Calculator', desc: 'Add or subtract hours and minutes accurately' },
  { id: 'profit-loss', name: 'Profit & Loss Calculator', desc: 'Calculate net profit/loss, margin %, and markup %' },
  { id: 'tax-calc', name: 'Income / Sales Tax Calculator', desc: 'Estimate payable tax and net take-home amount' },
  { id: 'electricity-cost', name: 'Electricity Cost Calculator', desc: 'Estimate appliance kWh consumption and 30-day utility cost' },
  { id: 'fuel-cost', name: 'Fuel Trip Cost Calculator', desc: 'Calculate liters required and trip fuel expenditure' },
];

const CORE_PAGES: GlobalSearchResult[] = [
  { id: 'pg-feed', title: 'Personalized Global Intelligence Feed', description: 'Country and city-aware briefing unifying weather, news, bullion, fuel, FX, alerts, and careers.', category: 'Pages', region: 'Worldwide', path: '/feed' },
  { id: 'pg-ai', title: 'AI Daily Assistant (Multilingual Search Grounded)', description: 'Ask in English, Urdu, or Roman Urdu; summarize articles, compare countries, and explain markets.', category: 'Pages', region: 'Worldwide', path: '/ai-assistant' },
  { id: 'pg-world', title: 'Interactive World Explorer & Country Comparison', description: '200+ countries, flags, capitals, populations, FX, weather, and side-by-side comparison.', category: 'Pages', region: 'Worldwide', path: '/world-explorer' },
  { id: 'pg-alerts', title: 'Smart Price Alert System', description: 'Set price above, below, and % move alerts on Gold, Oil, Forex, Crypto, Stocks, Fuel & Produce.', category: 'Markets', region: 'Worldwide', path: '/price-alerts' },
  { id: 'pg-knowledge', title: 'Daily Knowledge & Interactive Quiz Center', description: '13 science, space, AI, geography & history categories, Wikipedia On-This-Day, and live daily quiz.', category: 'Education', region: 'Worldwide', path: '/knowledge' },
  { id: 'pg-infographics', title: 'Daily Infographic Center (PNG Export)', description: '15 visual data infographic categories driven by live platform feeds with PNG download.', category: 'Pages', region: 'Worldwide', path: '/infographics' },
  { id: 'pg-planner', title: 'Personal Daily Planner & Expense Tracker', description: 'Tasks, reminders, goals, monthly calendar, expense tracker, and pinned notes.', category: 'Pages', region: 'Worldwide', path: '/planner' },
  { id: 'pg-dashboard', title: 'My Personal Dashboard', description: 'Saved news, articles, infographics, favourite markets, countries, and recent searches.', category: 'Pages', region: 'Worldwide', path: '/dashboard' },
  { id: 'pg-events', title: 'Global Events & Public Holidays Calendar', description: 'Live Nager.Date public holidays, UN international days, and Pakistan observances.', category: 'Pages', region: 'Worldwide', path: '/events' },
  { id: 'pg-flights', title: 'Live Flight Tracker (ADS-B Radar)', description: 'Track airborne commercial aircraft positions, altitude, ground speed, and callsigns.', category: 'Pages', region: 'Worldwide', path: '/flights' },
  { id: 'pg-shipping', title: 'Shipping, Ports & Container Cargo Portals', description: 'Major maritime ports directory, maritime news, and official carrier tracking links.', category: 'Pages', region: 'Worldwide', path: '/shipping' },
  { id: 'pg-fuel', title: 'Fuel Price Explorer (Petrol, Diesel, LPG & Crude)', description: 'Pakistan PSO fuel tariffs, global refined fuel futures, and official energy portals.', category: 'Markets', region: 'Worldwide', path: '/fuel-prices' },
  { id: 'pg-agri', title: 'Agriculture & Food Intelligence', description: 'AMIS Punjab wholesale crop & vegetable mandis, CBOT crop futures, and agri weather.', category: 'Pages', region: 'Worldwide', path: '/agriculture' },
  { id: 'pg-property', title: 'Property & Real Estate Explorer', description: 'Home mortgage & rental yield estimator alongside title verification & housing guides.', category: 'Business', region: 'Worldwide', path: '/property' },
  { id: 'pg-weather', title: 'Global Weather & Auto-Location Forecasts', description: 'Detect location or search cities for hourly, 7-day, UV, wind, and sunrise/sunset.', category: 'Pages', region: 'Worldwide', path: '/weather' },
  { id: 'pg-markets', title: 'Global Financial Markets: Stocks, Gold, Silver, Oil & Crypto', description: 'PSX KSE-100, S&P 500, NASDAQ, DAX, Hang Seng, Gold/Silver in Pakistan & USD, Oil, Bitcoin & FX.', category: 'Markets', region: 'Worldwide', path: '/markets' },
  { id: 'pg-news', title: 'Global Live News Center', description: 'Breaking, World, Pakistan, Politics, Business, Tech, AI, Science, Cricket & Emergency news.', category: 'Pages', region: 'Worldwide', path: '/news' },
  { id: 'pg-trending', title: 'Trending Around the World', description: 'Top developing stories across bullion, stocks, crypto, sports, tech, politics, and events.', category: 'Pages', region: 'Worldwide', path: '/trending' },
  { id: 'pg-sports', title: 'Cricket & International Sports Center', description: 'Live/recent ESPNcricinfo cricket scorecards, Pakistan cricket, football, and ICC portals.', category: 'Pages', region: 'Worldwide', path: '/sports' },
  { id: 'pg-emergencies', title: 'Pakistan & International Accident & Emergency Alerts', description: 'USGS earthquakes, GDACS hazard alerts, and verified public safety incident reports.', category: 'Pages', region: 'Worldwide', path: '/emergencies' },
  { id: 'pg-jobs', title: 'Jobs, Careers & Official Government Portals', description: 'Live remote & international vacancies plus Pakistan FPSC, PPSC, NJP & HEC portals.', category: 'Pages', region: 'Worldwide', path: '/jobs' },
  { id: 'pg-companies', title: 'Company Reviews & Corporate Profiles', description: 'Independent reviews and live stock quotes for global and Pakistani companies.', category: 'Companies', region: 'Worldwide', path: '/companies' },
  { id: 'pg-entertainment', title: 'Celebrity News, Interviews & Entertainment', description: 'Film, music, TV coverage and labeled editorial career profiles.', category: 'Pages', region: 'Worldwide', path: '/entertainment' },
  { id: 'pg-business', title: 'Business & Global Economy Hub', description: 'Inflation, interest rates, Pakistan economy, trade, and entrepreneurship guides.', category: 'Business', region: 'Worldwide', path: '/business' },
  { id: 'pg-tech', title: 'Technology & Artificial Intelligence', description: 'AI tools, software guides, smartphones, laptops, and cybersecurity.', category: 'Technology', region: 'Worldwide', path: '/technology' },
  { id: 'pg-edu', title: 'Education & Career Hub', description: 'Free online learning, official scholarship directories, programming, and interview prep.', category: 'Education', region: 'Worldwide', path: '/education' },
  { id: 'pg-travel', title: 'Travel & Everyday Lifestyle', description: 'Travel planning, official visa portals, nutrition, home efficiency, and productivity.', category: 'Travel', region: 'Worldwide', path: '/travel' },
];

function mapCountryToRegion(country: string): string {
  const c = country.toLowerCase();
  if (c.includes('pakistan')) return 'Pakistan';
  if (c.includes('united states') || c.includes('canada')) return 'North America';
  if (c.includes('europe') || c.includes('united kingdom') || c.includes('turkey')) return 'Europe';
  if (c.includes('emirates') || c.includes('saudi')) return 'Middle East';
  if (c.includes('japan') || c.includes('singapore') || c.includes('asia')) return 'Asia';
  return 'Worldwide';
}

export function searchPlatformContent(
  query: string,
  categoryFilter = 'All',
  regionFilter = 'Worldwide',
): GlobalSearchResult[] {
  const q = query.trim().toLowerCase();

  const pool: GlobalSearchResult[] = [
    ...CORE_PAGES,
    ...MARKET_CATEGORIES.map((m) => ({
      id: `mkt-${m.slug}`,
      title: `${m.name} — ${m.shortTitle}`,
      description: `${m.tagline} (${m.keywords.join(', ')})`,
      category: 'Markets' as const,
      region: m.regions.includes('Pakistan') && m.regions[0] === 'Pakistan' ? 'Pakistan' : 'Worldwide',
      path: `/markets/${m.slug}`,
    })),
    ...ARTICLES.map((a) => ({
      id: `art-${a.slug}`,
      title: a.title,
      description: a.summary,
      category: 'Articles' as const,
      region: a.slug.includes('pakistan') ? 'Pakistan' : 'Worldwide',
      path: `/articles/${a.slug}`,
    })),
    ...COMPANY_PROFILES.map((co) => ({
      id: `co-${co.slug}`,
      title: `${co.name}${co.ticker ? ` (${co.ticker})` : ''} — Company Profile`,
      description: `${co.industry} (${co.country}): ${co.overview}`,
      category: 'Companies' as const,
      region: mapCountryToRegion(co.country),
      path: '/companies',
    })),
    ...OFFICIAL_CAREER_PORTALS.map((p) => ({
      id: `portal-${p.id}`,
      title: `${p.name} — ${p.category}`,
      description: p.description,
      category: 'Career Portals' as const,
      region: mapCountryToRegion(p.country),
      path: '/jobs',
    })),
    ...TOOLS_INDEX.map((t) => ({
      id: `tool-${t.id}`,
      title: t.name,
      description: t.desc,
      category: 'Tools' as const,
      region: 'Worldwide',
      path: `/tools?tool=${t.id}`,
    })),
    ...FEATURED_CITIES.map((c) => ({
      id: `city-${c.id}`,
      title: `${c.name}, ${c.country} Weather`,
      description: `Live forecast, humidity, wind, UV index, and 7-day weather outlook for ${c.name}.`,
      category: 'Weather Cities' as const,
      region: c.region === 'Asia Pacific' ? 'Asia' : c.region,
      path: `/weather?city=${encodeURIComponent(c.name)}`,
    })),
    ...BUSINESS_GUIDES.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.summary,
      category: 'Business' as const,
      region: g.title.toLowerCase().includes('pakistan') ? 'Pakistan' : 'Worldwide',
      path: '/business',
    })),
    ...TECH_GUIDES.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.summary,
      category: 'Technology' as const,
      region: 'Worldwide',
      path: '/technology',
    })),
    ...EDUCATION_GUIDES.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.summary,
      category: 'Education' as const,
      region: g.title.toLowerCase().includes('pakistan') ? 'Pakistan' : 'Worldwide',
      path: '/education',
    })),
    ...TRAVEL_GUIDES.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.summary,
      category: 'Travel' as const,
      region: 'Worldwide',
      path: '/travel',
    })),
  ];

  const byCat =
    categoryFilter === 'All' ? pool : pool.filter((item) => item.category === categoryFilter);

  const byRegion =
    regionFilter === 'Worldwide'
      ? byCat
      : byCat.filter((item) => item.region === regionFilter || item.region === 'Worldwide');

  if (!q) return byRegion.slice(0, 20);

  return byRegion
    .map((item) => {
      const titleHit = item.title.toLowerCase().includes(q) ? 3 : 0;
      const catHit = item.category.toLowerCase().includes(q) ? 2 : 0;
      const descHit = item.description.toLowerCase().includes(q) ? 1 : 0;
      return { item, score: titleHit + catHit + descHit };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);
}
