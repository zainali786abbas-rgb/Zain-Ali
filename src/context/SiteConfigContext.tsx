import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface SiteAnnouncementConfig {
  enabled: boolean;
  text: string;
  tone: 'emerald' | 'info' | 'warning';
  linkLabel: string;
  linkUrl: string;
}

export type AnnouncementTargetSection =
  | 'homepage'
  | 'markets'
  | 'weather'
  | 'news'
  | 'sports'
  | 'jobs'
  | 'articles'
  | 'global';

export interface ScopedAnnouncementItem {
  id: string;
  title: string;
  message: string;
  category: string;
  targetSection: AnnouncementTargetSection;
  tone: 'emerald' | 'info' | 'warning';
  linkLabel: string;
  linkUrl: string;
  imageUrl: string;
  active: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SiteMaintenanceConfig {
  enabled: boolean;
  message: string;
}

export interface HomepageSectionsConfig {
  intelligenceModules: boolean;
  breakingNews: boolean;
  trending: boolean;
  globalSnapshot: boolean;
  localWeather: boolean;
  stockMarkets: boolean;
  goldSilverOil: boolean;
  pakistanNews: boolean;
  worldNews: boolean;
  sports: boolean;
  emergencies: boolean;
  jobs: boolean;
  techAi: boolean;
  entertainment: boolean;
  companies: boolean;
  articles: boolean;
  exploreCategories: boolean;
}

export const DEFAULT_SECTIONS_ORDER: Array<keyof HomepageSectionsConfig> = [
  'intelligenceModules',
  'breakingNews',
  'trending',
  'globalSnapshot',
  'localWeather',
  'stockMarkets',
  'goldSilverOil',
  'pakistanNews',
  'worldNews',
  'sports',
  'emergencies',
  'jobs',
  'techAi',
  'entertainment',
  'companies',
  'articles',
  'exploreCategories',
];

export interface SocialLinksConfig {
  facebook: string;
  twitter: string;
  youtube: string;
  linkedin: string;
  instagram: string;
  whatsapp: string;
}

export interface PublicSiteSettings {
  siteTitle: string;
  siteTagline: string;
  siteDescription: string;
  heroTitle: string;
  heroSubtitle: string;
  logoUrl: string;
  faviconUrl: string;
  contactEmail: string;
  contactPhone: string;
  socialLinks: SocialLinksConfig;
  defaultLanguage: 'en' | 'ur' | 'ur-Latn';
  defaultTimezone: string;
  defaultCurrency: 'PKR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SAR';
  defaultTheme: 'dark' | 'light';
  publicVisibility: boolean;
  defaultNotificationsEnabled: boolean;
  announcement: SiteAnnouncementConfig;
  maintenanceMode: SiteMaintenanceConfig;
  sections: HomepageSectionsConfig;
  sectionsOrder: Array<keyof HomepageSectionsConfig>;
  hiddenNavLinks: string[];
  customFooterLinks: Array<{ label: string; url: string }>;
  updatedAt?: string;
}

export interface PublicCustomBulletin {
  id: string;
  title: string;
  summary: string;
  category: string;
  country: string;
  sourceName?: string;
  url: string;
  imageUrl?: string;
  isBreaking: boolean;
  featured?: boolean;
  showOnHomepage?: boolean;
  active: boolean;
  scheduledAt?: string | null;
  publishedAt: string;
}

export interface CmsArticleItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  author: string;
  readingTime: string;
  image: string;
  imageAlt: string;
  keyTakeaways: string[];
  bodyParagraphs: string[];
  status: 'published' | 'draft' | 'scheduled';
  scheduledAt: string | null;
  featured: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MarketCategoryControl {
  enabled: boolean;
  posterUrl: string;
  providerPreference: 'auto' | 'yahoo_finance' | 'exchange_rate_api' | 'amis_pakistan' | 'pso_reference';
  featured: boolean;
  customNote: string;
}

export interface MarketControlSettings {
  defaultCurrency: 'USD' | 'PKR' | 'EUR' | 'GBP' | 'AED' | 'SAR';
  bullionUnit: 'tola' | 'gram' | 'oz';
  showDerivedPakistanRates: boolean;
  categoryControls: Record<string, MarketCategoryControl>;
  updatedAt?: string;
}

export interface AiControlSettings {
  enabled: boolean;
  model: 'gemini-4-hydrogen' | 'gemini-2.5-flash' | 'gemini-2.5-pro';
  defaultLanguage: 'Auto' | 'English' | 'Urdu' | 'Roman Urdu';
  includeLiveContextDefault: boolean;
  maxRequestsPerMinute: number;
  enabledModes: {
    askAnything: boolean;
    summarize: boolean;
    compareCountries: boolean;
    marketExplainer: boolean;
    translate: boolean;
    shortReport: boolean;
  };
}

export interface SeoRouteOverride {
  title: string;
  description: string;
  keywords: string;
  noIndex: boolean;
}

export interface SeoControlSettings {
  siteDescription: string;
  keywords: string;
  defaultOgImage: string;
  googleSiteVerification: string;
  twitterHandle: string;
  indexingEnabled: boolean;
  sitemapEnabled: boolean;
  robotsDisallowPaths: string[];
  routeOverrides: Record<string, SeoRouteOverride>;
}

export type AdPlacementId =
  | 'homepage_mid'
  | 'article_inline'
  | 'article_sidebar'
  | 'markets_top'
  | 'news_feed';

export interface AdPlacementConfig {
  enabled: boolean;
  slotId: string;
  format: 'auto' | 'banner' | 'rectangle';
  customHeadline: string;
  customLinkUrl: string;
  customImageUrl: string;
}

export interface AdControlSettings {
  adsEnabled: boolean;
  adsensePublisherId: string;
  adLabelText: string;
  placements: Record<AdPlacementId, AdPlacementConfig>;
}

export const DEFAULT_PUBLIC_SITE_SETTINGS: PublicSiteSettings = {
  siteTitle: 'Daily Life Helper',
  siteTagline: 'Global Live Information Platform',
  siteDescription:
    'Verified international news, local weather forecasts, financial markets, bullion & crypto rates, sports scores, careers, and daily browser tools.',
  heroTitle: 'Everything You Need to Know, All in One Place.',
  heroSubtitle:
    'Verified international news, automatic local weather, global stock markets, bullion & crypto rates, cricket scores, emergency advisories, career portals, and practical everyday tools.',
  logoUrl: '',
  faviconUrl: '',
  contactEmail: 'zainali786abbas@gmail.com',
  contactPhone: '03078378871',
  socialLinks: {
    facebook: '',
    twitter: '',
    youtube: '',
    linkedin: '',
    instagram: '',
    whatsapp: '',
  },
  defaultLanguage: 'en',
  defaultTimezone: 'Asia/Karachi',
  defaultCurrency: 'PKR',
  defaultTheme: 'dark',
  publicVisibility: true,
  defaultNotificationsEnabled: true,
  announcement: {
    enabled: false,
    text: '',
    tone: 'emerald',
    linkLabel: '',
    linkUrl: '',
  },
  maintenanceMode: {
    enabled: false,
    message: 'We are currently performing scheduled updates to our live data feeds. Please check back shortly.',
  },
  sections: {
    intelligenceModules: true,
    breakingNews: true,
    trending: true,
    globalSnapshot: true,
    localWeather: true,
    stockMarkets: true,
    goldSilverOil: true,
    pakistanNews: true,
    worldNews: true,
    sports: true,
    emergencies: true,
    jobs: true,
    techAi: true,
    entertainment: true,
    companies: true,
    articles: true,
    exploreCategories: true,
  },
  sectionsOrder: [...DEFAULT_SECTIONS_ORDER],
  hiddenNavLinks: [],
  customFooterLinks: [],
};

const DEFAULT_MARKET_CONTROLS: MarketControlSettings = {
  defaultCurrency: 'PKR',
  bullionUnit: 'tola',
  showDerivedPakistanRates: true,
  categoryControls: {},
};

const DEFAULT_AI_CONFIG: AiControlSettings = {
  enabled: true,
  model: 'gemini-4-hydrogen',
  defaultLanguage: 'Auto',
  includeLiveContextDefault: true,
  maxRequestsPerMinute: 20,
  enabledModes: {
    askAnything: true,
    summarize: true,
    compareCountries: true,
    marketExplainer: true,
    translate: true,
    shortReport: true,
  },
};

const DEFAULT_SEO_CONFIG: SeoControlSettings = {
  siteDescription: '',
  keywords: '',
  defaultOgImage: '',
  googleSiteVerification: '',
  twitterHandle: '',
  indexingEnabled: true,
  sitemapEnabled: true,
  robotsDisallowPaths: ['/admin', '/api/'],
  routeOverrides: {},
};

const DEFAULT_AD_CONFIG: AdControlSettings = {
  adsEnabled: false,
  adsensePublisherId: '',
  adLabelText: 'Advertisement',
  placements: {
    homepage_mid: { enabled: false, slotId: '', format: 'auto', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    article_inline: { enabled: false, slotId: '', format: 'auto', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    article_sidebar: { enabled: false, slotId: '', format: 'rectangle', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    markets_top: { enabled: false, slotId: '', format: 'banner', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
    news_feed: { enabled: false, slotId: '', format: 'auto', customHeadline: '', customLinkUrl: '', customImageUrl: '' },
  },
};

interface SiteConfigContextValue {
  siteConfig: PublicSiteSettings;
  bulletins: PublicCustomBulletin[];
  announcements: ScopedAnnouncementItem[];
  cmsArticles: CmsArticleItem[];
  marketControls: MarketControlSettings;
  aiConfig: AiControlSettings;
  seoConfig: SeoControlSettings;
  adConfig: AdControlSettings;
  refreshSiteConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  siteConfig: DEFAULT_PUBLIC_SITE_SETTINGS,
  bulletins: [],
  announcements: [],
  cmsArticles: [],
  marketControls: DEFAULT_MARKET_CONTROLS,
  aiConfig: DEFAULT_AI_CONFIG,
  seoConfig: DEFAULT_SEO_CONFIG,
  adConfig: DEFAULT_AD_CONFIG,
  refreshSiteConfig: async () => {},
});

export function trackPlatformEvent(payload: {
  path: string;
  searchQuery?: string;
  toolId?: string;
  marketSlug?: string;
}) {
  fetch('/api/telemetry/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

export function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const [siteConfig, setSiteConfig] = useState<PublicSiteSettings>(DEFAULT_PUBLIC_SITE_SETTINGS);
  const [bulletins, setBulletins] = useState<PublicCustomBulletin[]>([]);
  const [announcements, setAnnouncements] = useState<ScopedAnnouncementItem[]>([]);
  const [cmsArticles, setCmsArticles] = useState<CmsArticleItem[]>([]);
  const [marketControls, setMarketControls] = useState<MarketControlSettings>(DEFAULT_MARKET_CONTROLS);
  const [aiConfig, setAiConfig] = useState<AiControlSettings>(DEFAULT_AI_CONFIG);
  const [seoConfig, setSeoConfig] = useState<SeoControlSettings>(DEFAULT_SEO_CONFIG);
  const [adConfig, setAdConfig] = useState<AdControlSettings>(DEFAULT_AD_CONFIG);

  const refreshSiteConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/site-config');
      if (!res.ok) return;
      const data = (await res.json()) as {
        settings?: Partial<PublicSiteSettings>;
        bulletins?: PublicCustomBulletin[];
        announcements?: ScopedAnnouncementItem[];
        cmsArticles?: CmsArticleItem[];
        marketControls?: MarketControlSettings;
        aiConfig?: AiControlSettings;
        seoConfig?: SeoControlSettings;
        adConfig?: AdControlSettings;
      };
      if (data.settings) {
        const incoming = data.settings;
        setSiteConfig((prev) => ({
          ...prev,
          ...incoming,
          socialLinks: {
            ...prev.socialLinks,
            ...(incoming.socialLinks ?? {}),
          },
          announcement: {
            ...prev.announcement,
            ...(incoming.announcement ?? {}),
          },
          maintenanceMode: {
            ...prev.maintenanceMode,
            ...(incoming.maintenanceMode ?? {}),
          },
          sections: {
            ...prev.sections,
            ...(incoming.sections ?? {}),
          },
          sectionsOrder:
            Array.isArray(incoming.sectionsOrder) && incoming.sectionsOrder.length > 0
              ? incoming.sectionsOrder
              : prev.sectionsOrder,
          hiddenNavLinks: Array.isArray(incoming.hiddenNavLinks) ? incoming.hiddenNavLinks : prev.hiddenNavLinks,
          customFooterLinks: Array.isArray(incoming.customFooterLinks) ? incoming.customFooterLinks : prev.customFooterLinks,
        }));
      }
      if (Array.isArray(data.bulletins)) setBulletins(data.bulletins);
      if (Array.isArray(data.announcements)) setAnnouncements(data.announcements);
      if (Array.isArray(data.cmsArticles)) setCmsArticles(data.cmsArticles);
      if (data.marketControls) setMarketControls(data.marketControls);
      if (data.aiConfig) setAiConfig(data.aiConfig);
      if (data.seoConfig) setSeoConfig(data.seoConfig);
      if (data.adConfig) setAdConfig(data.adConfig);
    } catch {
      // Fall back silently to defaults
    }
  }, []);

  useEffect(() => {
    void refreshSiteConfig();
  }, [refreshSiteConfig]);

  // Apply dynamic favicon when configured in Website Settings
  useEffect(() => {
    const url = siteConfig.faviconUrl?.trim();
    if (!url) return;
    if (!(url.startsWith('/') || url.startsWith('https://') || url.startsWith('http://'))) return;
    let iconLink = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      document.head.appendChild(iconLink);
    }
    iconLink.href = url;
  }, [siteConfig.faviconUrl]);

  return (
    <SiteConfigContext.Provider
      value={{
        siteConfig,
        bulletins,
        announcements,
        cmsArticles,
        marketControls,
        aiConfig,
        seoConfig,
        adConfig,
        refreshSiteConfig,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): SiteConfigContextValue {
  return useContext(SiteConfigContext);
}
