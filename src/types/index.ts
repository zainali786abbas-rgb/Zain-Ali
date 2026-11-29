export type DataMode = 'live' | 'delayed' | 'derived' | 'reference' | 'unavailable';

export interface CityInfo {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  region: 'Pakistan' | 'Middle East' | 'Europe' | 'North America' | 'Asia Pacific';
  lat: number;
  lon: number;
  timezone: string;
}

export interface WeatherCurrent {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  precipitationProb?: number | null;
  visibilityKm: number | null;
  uvIndex: number | null;
  weatherCode: number;
  condition: string;
  isDay: boolean;
}

export interface WeatherHourlyPoint {
  time: string;
  temperature: number;
  weatherCode: number;
  condition: string;
  precipitationProb: number | null;
}

export interface WeatherDailyPoint {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  condition: string;
  sunrise: string;
  sunset: string;
  uvIndexMax: number | null;
  precipitationSum: number | null;
}

export interface WeatherResponse {
  city: {
    name: string;
    country: string;
    lat: number;
    lon: number;
    timezone: string;
  };
  stationNote?: string;
  current: WeatherCurrent | null;
  hourly: WeatherHourlyPoint[];
  daily: WeatherDailyPoint[];
  sunrise: string | null;
  sunset: string | null;
  alerts: string[];
  sourceName: string;
  lastUpdated: string;
  dataMode: DataMode;
  error?: string;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  category:
    | 'precious_metal'
    | 'energy'
    | 'commodity'
    | 'industrial_metal'
    | 'food_commodity'
    | 'fuel'
    | 'bond'
    | 'index'
    | 'crypto';
  unit: string;
  currency: string;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  marketState: string;
  exchangeTimezone?: string;
  tradingHoursNote?: string;
  dataMode: DataMode;
  sourceName: string;
  lastUpdated: string;
  history: Array<{ date: string; close: number }>;
  note?: string;
}

export interface GoldPkrRates {
  perGram24k: number;
  per10Grams24k: number;
  perTola24k: number;
  perTola22k: number;
  perTola21k: number;
  perTola18k: number;
  perGram22k: number;
  perGram21k: number;
  perGram18k: number;
  silverPerGramPkr: number;
  silverPerOuncePkr: number;
  silverPerTolaPkr: number;
  silverPerKgPkr: number;
  usdToPkrUsed: number;
  xauUsdUsed: number;
  xagUsdUsed: number;
  dataMode: DataMode;
  note: string;
  lastUpdated: string;
}

export interface ProduceItemPrice {
  id: string;
  name: string;
  group: 'vegetable' | 'fruit' | 'crop';
  unit: string;
  city: string;
  country: string;
  minPrice: number | null;
  maxPrice: number | null;
  fqpPrice: number | null;
  perKgEstimate: number | null;
  currency: string;
  dateLabel: string;
  sourceName: string;
  sourceUrl: string;
  status: 'live' | 'delayed' | 'unavailable';
  priceType: 'Wholesale Mandi' | 'International Benchmark' | 'Unavailable';
}

export interface ProduceMarketResponse {
  country: string;
  city: string;
  availablePakistanCities: string[];
  vegetables: ProduceItemPrice[];
  fruits: ProduceItemPrice[];
  crops: ProduceItemPrice[];
  sourceSummary: string;
  lastUpdated: string;
  dataMode: DataMode;
  notice?: string;
}

export interface FuelPriceItem {
  id: string;
  name: string;
  region: string;
  price: number | null;
  currency: string;
  unit: string;
  effectiveDate: string;
  sourceName: string;
  sourceUrl: string;
  status: 'live' | 'delayed' | 'unavailable';
  note?: string;
}

export interface TreasuryYieldPoint {
  maturity: string;
  yieldPct: number;
}

export interface BondsMarketResponse {
  yieldCurveDate: string | null;
  usTreasuryCurve: TreasuryYieldPoint[];
  usTreasuryHistory10Y: Array<{ date: string; value: number }>;
  sourceName: string;
  sourceUrl: string;
  lastUpdated: string;
  dataMode: DataMode;
}

export type ChartRangeKey = '1D' | '1W' | '1M' | '6M' | '1Y';

export interface MarketHistoryResponse {
  symbol: string;
  range: ChartRangeKey;
  points: Array<{ label: string; value: number }>;
  sourceName: string;
  lastUpdated: string;
  dataMode: DataMode;
}

export interface MarketsResponse {
  quotes: MarketQuote[];
  pakistanBullion: GoldPkrRates | null;
  fuelPakistan?: FuelPriceItem[];
  bondsSummary?: BondsMarketResponse;
  produceSnapshot?: ProduceMarketResponse;
  referenceNotices: Array<{
    name: string;
    category: string;
    status: string;
    officialSource: string;
    officialUrl: string;
    note: string;
  }>;
  sourceName: string;
  lastUpdated: string;
  dataMode: DataMode;
  error?: string;
}

export interface CurrencyResponse {
  base: string;
  rates: Record<string, number>;
  sourceName: string;
  lastUpdated: string;
  nextUpdate?: string;
  dataMode: DataMode;
  error?: string;
}

export interface CurrencyHistoryResponse {
  from: string;
  to: string;
  series: Array<{ date: string; rate: number }>;
  sourceName: string;
  lastUpdated: string;
  dataMode: DataMode;
  note?: string;
}

export type NewsCategory =
  | 'Breaking'
  | 'World'
  | 'Pakistan'
  | 'International Politics'
  | 'Business'
  | 'Financial'
  | 'Technology'
  | 'AI'
  | 'Science'
  | 'Health & Lifestyle'
  | 'Education'
  | 'Entertainment'
  | 'Sports'
  | 'Cricket'
  | 'Environment'
  | 'Accident & Emergency'
  | 'Economy'
  | 'Agriculture'
  | 'Energy'
  | 'Travel & Tourism';

export type VerificationStatus =
  | 'VERIFIED'
  | 'OFFICIAL SOURCE'
  | 'DEVELOPING'
  | 'UNCONFIRMED'
  | 'DISPUTED'
  | 'CORRECTED'
  | 'RETRACTED';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  country?: string;
  region?: string;
  sourceName: string;
  url: string;
  publishedAt: string;
  verifiedAt?: string;
  isBreaking?: boolean;
  badge?: 'Trending' | 'Developing' | 'Updated' | 'Verified';
  image?: string;
  isIllustrativeVisual?: boolean;
  videoId?: string;
  videoUrl?: string;
  videoEmbedUrl?: string;
  videoStatus?: 'available' | 'unavailable';
  verificationStatus?: VerificationStatus;
  supportingSourcesCount?: number;
  supportingSources?: Array<{ sourceName: string; domain: string; url: string }>;
  correctionCount?: number;
}

export interface NewsResponse {
  items: NewsItem[];
  sourceSummary: string;
  lastUpdated: string;
  dataMode: DataMode;
  error?: string;
}

export interface ArchivedNewsItem {
  id: string;
  headline: string;
  summary: string;
  category: NewsCategory;
  country: string;
  region: string;
  sourceName: string;
  sourceDomain: string;
  url: string;
  publishedAt: string;
  eventDate: string;
  collectedAt: string;
  verifiedAt: string | null;
  verificationStatus: VerificationStatus;
  publishState: 'published' | 'held_for_review' | 'rejected' | 'retracted';
  supportingSources: Array<{ sourceName: string; domain: string; url: string; collectedAt: string }>;
  correctionHistory: Array<{
    id: string;
    editedBy: string;
    previousStatus: VerificationStatus;
    newStatus: VerificationStatus;
    note: string;
    editedAt: string;
  }>;
}

export interface MarketArchivePoint {
  id: string;
  assetKey: string;
  assetLabel: string;
  category: string;
  unit: string;
  currency: string;
  value: number;
  previousValue: number | null;
  changePct: number | null;
  sourceName: string;
  timestamp: string;
  date: string;
  anomalyFlag?: string;
}

export interface DailyBriefingDoc {
  id: string;
  date: string;
  generatedAt: string;
  aiEnhanced: boolean;
  executiveSummary: string;
  totalVerifiedStories: number;
  totalMarketAssets: number;
  desks: Array<{
    deskId: string;
    deskTitle: string;
    categories: string[];
    summaryBullets: string[];
    highlights: Array<{
      id?: string;
      title: string;
      sourceName: string;
      url?: string;
      verificationStatus?: VerificationStatus;
      publishedAt?: string;
      metricValue?: string;
    }>;
  }>;
}

export interface EmergencyIncident {
  id: string;
  title: string;
  summary: string;
  incidentType:
    | 'Earthquake'
    | 'Flood & Storm'
    | 'Cyclone & Weather'
    | 'Wildfire'
    | 'Road & Traffic'
    | 'Railway & Aviation'
    | 'Public Safety';
  location: string;
  country: string;
  region: string;
  severity: 'Advisory' | 'Moderate' | 'Severe';
  status: 'Verified' | 'Developing' | 'Updated';
  sourceName: string;
  url: string;
  publishedAt: string;
  updatedAt: string;
  isIllustrativeVisual: boolean;
}

export interface EmergenciesResponse {
  items: EmergencyIncident[];
  sourceSummary: string;
  lastUpdated: string;
  dataMode: DataMode;
  error?: string;
}

export interface SportsScoreItem {
  id: string;
  title: string;
  teamA: string;
  teamB: string;
  scoreA?: string;
  scoreB?: string;
  statusText: string;
  matchState: 'live' | 'upcoming' | 'completed';
  isLive: boolean;
  sport: 'Cricket' | 'Football' | 'Tennis' | 'International Sports';
  tournament: string;
  venue?: string;
  detailText?: string;
  sourceName: string;
  url: string;
  publishedAt: string;
}

export interface SportsResponse {
  liveScores: SportsScoreItem[];
  cricketNews: NewsItem[];
  footballNews: NewsItem[];
  otherSportsNews: NewsItem[];
  sourceSummary: string;
  lastUpdated: string;
  dataMode: DataMode;
  error?: string;
}

export interface JobPostingItem {
  id: string;
  title: string;
  company: string;
  country: string;
  city: string;
  region: string;
  category:
    | 'Technology'
    | 'Engineering'
    | 'Banking & Finance'
    | 'Education'
    | 'Healthcare'
    | 'Remote / WFH'
    | 'International'
    | 'Internships'
    | 'Business & Operations';
  employmentType: string;
  qualifications: string;
  salary: string;
  deadline: string;
  applyUrl: string;
  publishedAt: string;
  sourceName: string;
  verificationStatus: 'Active Feed Listing' | 'Official Portal';
}

export interface JobsResponse {
  items: JobPostingItem[];
  sourceSummary: string;
  lastUpdated: string;
  dataMode: DataMode;
  error?: string;
}

export interface TrendingItem {
  id: string;
  topic: string;
  title: string;
  explanation: string;
  marketOrCountry: string;
  sourceName: string;
  url: string;
  isExternal: boolean;
  publishedAt: string;
  indicator: 'Trending' | 'Developing' | 'Updated' | 'Verified';
  image: string;
}

export interface TrendingResponse {
  items: TrendingItem[];
  lastUpdated: string;
  dataMode: DataMode;
}

export interface CompanyProfile {
  slug: string;
  name: string;
  shortMark: string;
  ticker?: string;
  industry:
    | 'Technology'
    | 'Banking & Finance'
    | 'E-commerce'
    | 'Automobile'
    | 'Telecommunications'
    | 'Startups & Fintech'
    | 'Global Brands';
  country: string;
  founded: string;
  headquarters: string;
  website: string;
  investorUrl?: string;
  overview: string;
  products: string[];
  recentDevelopments: string;
  financialSummary: string;
  editorialStrengths: string[];
  editorialLimitations: string[];
  publicFeedbackSummary: string;
  sourceLinks: Array<{ label: string; url: string }>;
  lastReviewed: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  subpoints?: Array<{ title: string; detail: string }>;
}

export type ArticleCategory =
  | 'International News Analysis'
  | 'Celebrity Profiles'
  | 'Cricket Match Analysis'
  | 'Company Reviews'
  | 'Job & Career Strategy'
  | 'Stock Market Updates'
  | 'Markets & Gold'
  | 'Energy & Economy'
  | 'Technology & AI'
  | 'Business & Finance'
  | 'Weather & Earth'
  | 'Education & Career'
  | 'Travel & Lifestyle'
  | 'Science & Innovation';

export interface ArticleItem {
  slug: string;
  title: string;
  summary: string;
  category: ArticleCategory;
  author?: string;
  isEditorialProfile?: boolean;
  publishedAt: string;
  updatedAt: string;
  readingTime: string;
  image: string;
  imageAlt: string;
  keyTakeaways: string[];
  sections: ArticleSection[];
  sources?: Array<{ label: string; url: string }>;
  relatedSlugs: string[];
}

export interface GuideCardItem {
  id: string;
  title: string;
  subcategory: string;
  summary: string;
  keyFacts: string[];
  details: string[];
  officialSource?: string;
  officialUrl?: string;
  lastVerified?: string;
  badgeLabel?: string;
}

export interface AiChatSource {
  title: string;
  uri: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: AiChatSource[];
  usedLiveContext?: boolean;
  timestamp: string;
}

export interface WorldCountryItem {
  name: string;
  officialName: string;
  cca2: string;
  cca3: string;
  capital: string;
  region: string;
  subregion: string;
  areaKm2: number;
  population: number | null;
  populationYear?: number;
  currencies: Array<{ code: string; name: string; symbol: string }>;
  languages: string[];
  timezones: string[];
  latlng: [number, number];
  borders: string[];
  flagEmoji: string;
  flagUrl: string;
  unMember: boolean;
  overview?: string;
  industries?: string[];
  educationHighlight?: string;
  tourismHighlights?: string[];
}

export interface PriceAlertRule {
  id: string;
  assetKey: string;
  assetLabel: string;
  category: string;
  unit: string;
  condition: 'above' | 'below' | 'pct_change';
  targetValue: number;
  baselineValue: number | null;
  notifyBrowser: boolean;
  notifyEmail: boolean;
  emailAddress?: string;
  active: boolean;
  createdAt: string;
  lastCheckedAt?: string;
  lastObservedValue?: number | null;
  triggeredCount: number;
  lastTriggeredAt?: string;
}

export interface AlertTriggerNotification {
  id: string;
  alertId: string;
  assetLabel: string;
  message: string;
  observedValue: number;
  targetValue: number;
  condition: 'above' | 'below' | 'pct_change';
  triggeredAt: string;
  read: boolean;
  emailSent?: boolean;
}

export interface KnowledgeCardItem {
  id: string;
  category: string;
  title: string;
  fact: string;
  explanation: string;
  sourceName: string;
  sourceUrl?: string;
  yearLabel?: string;
}

export interface QuizQuestionItem {
  id: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceName: string;
}

export interface GlobalEventItem {
  id: string;
  title: string;
  date: string;
  country: string;
  countryCode: string;
  category: 'Public Holiday' | 'International Day' | 'Tech & Science' | 'Sports' | 'Cultural' | 'Education & Business';
  description: string;
  sourceName: string;
  sourceUrl: string;
}

export interface LiveFlightState {
  hex: string;
  callsign: string;
  registration?: string;
  aircraftType?: string;
  altitudeFt: number | null;
  groundSpeedKts: number | null;
  headingDeg: number | null;
  lat: number | null;
  lon: number | null;
  squawk?: string;
  regionLabel: string;
}

export interface FlightsResponse {
  region: string;
  query?: string;
  aircraft: LiveFlightState[];
  sourceName: string;
  aviationStackConfigured: boolean;
  scheduledInfo?: {
    flightIata: string;
    airline: string;
    status: string;
    departureAirport: string;
    arrivalAirport: string;
    scheduledDeparture?: string;
    scheduledArrival?: string;
    delayMinutes?: number | null;
  } | null;
  notice: string;
  lastUpdated: string;
  dataMode: DataMode;
}

export interface PlannerTask {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  dueDate: string;
  dueTime?: string;
  completed: boolean;
  reminder?: boolean;
  createdAt: string;
}

export interface PlannerGoal {
  id: string;
  title: string;
  targetLabel: string;
  progressPct: number;
  deadline: string;
}

export interface PlannerExpense {
  id: string;
  title: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
}

export interface PlannerNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
}

export interface SavedBookmarkItem {
  id: string;
  type: 'news' | 'article' | 'infographic';
  title: string;
  subtitle?: string;
  url: string;
  isExternal: boolean;
  savedAt: string;
}

export interface IntelligenceFeedCard {
  id: string;
  section: string;
  title: string;
  summary: string;
  metric?: string;
  country: string;
  sourceName: string;
  timestamp: string;
  url: string;
  isExternal: boolean;
}

export interface IntelligenceFeedResponse {
  country: string;
  city: string;
  items: IntelligenceFeedCard[];
  lastUpdated: string;
  dataMode: DataMode;
}

export interface ShippingPortItem {
  name: string;
  country: string;
  code: string;
  role: string;
  url: string;
  lat: number;
  lon: number;
}

export interface TravelDestinationResponse {
  query: string;
  destination: {
    name: string;
    region?: string;
    country: string;
    countryCode: string;
    lat: number;
    lon: number;
    timezone: string;
    population?: number;
  } | null;
  summary: string | null;
  guideSourceName: string;
  guideUrl: string;
  thumbnailUrl?: string;
  currency?: {
    code: string;
    name: string;
    perUsd: number | null;
    pkrPerUnit: number | null;
  } | null;
  weather: {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    daily: Array<{ date: string; tempMin: number; tempMax: number; condition: string }>;
  } | null;
  iataVisaUrl: string;
  lastUpdated: string;
  dataMode: DataMode;
  error?: string;
}


