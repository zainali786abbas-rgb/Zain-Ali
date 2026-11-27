import type { CompanyProfile } from '../types';

export const COMPANY_PROFILES: CompanyProfile[] = [
  {
    slug: 'apple-inc',
    name: 'Apple Inc.',
    shortMark: 'AAPL',
    ticker: 'AAPL',
    industry: 'Technology',
    country: 'United States',
    founded: '1976',
    headquarters: 'Cupertino, California, USA',
    website: 'https://www.apple.com/',
    investorUrl: 'https://investor.apple.com/',
    overview:
      'Multinational consumer electronics, software, and digital services company designing iPhone, Mac, iPad, Apple Watch, custom Apple Silicon processors, and ecosystem services.',
    products: ['iPhone & iOS', 'Mac & Apple Silicon', 'iPad & Wearables', 'App Store, iCloud & Services'],
    recentDevelopments:
      'Continued transition to custom M-series and A-series silicon alongside on-device Apple Intelligence integration across operating systems.',
    financialSummary:
      'Publicly traded on NASDAQ (ticker: AAPL). Live delayed equity price and daily change are retrieved from market data feeds when markets are active.',
    editorialStrengths: [
      'Tight integration between custom silicon, operating system optimization, and long software support lifecycles.',
      'High customer retention supported by recurring digital services and hardware ecosystem continuity.',
      'Strong global supply chain scale and cash-flow generation.',
    ],
    editorialLimitations: [
      'Premium hardware pricing places flagship devices out of reach for budget-oriented segments.',
      'Closed ecosystem policies and app marketplace rules face ongoing regulatory scrutiny in the EU and US.',
      'Repairability and component upgrade flexibility remain limited on thin laptop and mobile form factors.',
    ],
    publicFeedbackSummary:
      'Public hardware owners consistently highlight build quality, battery efficiency on Apple Silicon laptops, and multi-year OS updates, while frequently citing accessory pricing and paid storage tiers as drawbacks. For verified third-party buyer reviews, consult independent consumer testing labs and public retail review boards.',
    sourceLinks: [
      { label: 'Apple Official Website', url: 'https://www.apple.com/' },
      { label: 'Apple Investor Relations', url: 'https://investor.apple.com/' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'microsoft-corporation',
    name: 'Microsoft Corporation',
    shortMark: 'MSFT',
    ticker: 'MSFT',
    industry: 'Technology',
    country: 'United States',
    founded: '1975',
    headquarters: 'Redmond, Washington, USA',
    website: 'https://www.microsoft.com/',
    investorUrl: 'https://www.microsoft.com/en-us/investor',
    overview:
      'Global enterprise software, cloud infrastructure (Azure), developer tooling (GitHub, VS Code), productivity suite (Microsoft 365), and gaming company.',
    products: ['Azure Cloud Platform', 'Microsoft 365 & Windows', 'GitHub & Developer Tools', 'Xbox & Surface'],
    recentDevelopments:
      'Heavy capital expansion in cloud AI data-center infrastructure and Copilot enterprise workflow integrations across Office and Azure.',
    financialSummary:
      'Publicly listed on NASDAQ (ticker: MSFT) and a core component of both the S&P 500 and Dow Jones Industrial Average.',
    editorialStrengths: [
      'Deep enterprise footprint combining operating systems, productivity software, identity management, and cloud compute.',
      'Strong developer mindshare through GitHub, TypeScript, and Visual Studio Code.',
      'Diversified revenue streams across commercial cloud, licensing, and LinkedIn.',
    ],
    editorialLimitations: [
      'Complex enterprise licensing tiers can be difficult for small organizations to audit and forecast.',
      'Massive data-center capital expenditure requires sustained enterprise AI adoption to justify long-term returns.',
      'Forced telemetry or feature rollouts in consumer Windows builds occasionally draw user pushback.',
    ],
    publicFeedbackSummary:
      'IT administrators praise Azure Active Directory integration and TypeScript/VS Code developer ergonomics, while home users sometimes criticize Windows update prompts and subscription fatigue across Office tiers.',
    sourceLinks: [
      { label: 'Microsoft Official', url: 'https://www.microsoft.com/' },
      { label: 'Microsoft Investor Relations', url: 'https://www.microsoft.com/en-us/investor' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'nvidia-corporation',
    name: 'NVIDIA Corporation',
    shortMark: 'NVDA',
    ticker: 'NVDA',
    industry: 'Technology',
    country: 'United States',
    founded: '1993',
    headquarters: 'Santa Clara, California, USA',
    website: 'https://www.nvidia.com/',
    investorUrl: 'https://investor.nvidia.com/',
    overview:
      'Fabless semiconductor leader designing accelerated computing GPUs, CUDA software ecosystems, networking interconnects, and AI data-center architectures.',
    products: ['Data Center AI GPUs', 'GeForce RTX Graphics', 'CUDA & AI Software Stack', 'Mellanox Networking'],
    recentDevelopments:
      'Sustained demand from hyperscale cloud providers and sovereign AI initiatives for Blackwell-generation compute clusters.',
    financialSummary:
      'Traded on NASDAQ (ticker: NVDA). Ranked among the largest global semiconductor firms by market capitalization.',
    editorialStrengths: [
      'CUDA software moat creates high switching friction across scientific computing and deep learning frameworks.',
      'Full-stack systems approach combining GPUs, NVLink interconnects, and networking.',
    ],
    editorialLimitations: [
      'Revenue concentration among a small group of major hyperscale cloud customers.',
      'Export licensing restrictions on high-end accelerators limit access to certain international markets.',
    ],
    publicFeedbackSummary:
      'AI researchers and 3D creators recognize unmatched CUDA library compatibility, whereas PC gamers regularly critique mid-range desktop GPU pricing and VRAM allocations.',
    sourceLinks: [
      { label: 'NVIDIA Official', url: 'https://www.nvidia.com/' },
      { label: 'NVIDIA Investor Relations', url: 'https://investor.nvidia.com/' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'amazon-com',
    name: 'Amazon.com, Inc.',
    shortMark: 'AMZN',
    ticker: 'AMZN',
    industry: 'E-commerce',
    country: 'United States',
    founded: '1994',
    headquarters: 'Seattle, Washington, USA',
    website: 'https://www.amazon.com/',
    investorUrl: 'https://ir.aboutamazon.com/',
    overview:
      'Global e-commerce marketplace, fulfillment logistics network, digital advertising platform, and cloud computing provider via Amazon Web Services (AWS).',
    products: ['Online Retail Marketplace', 'Amazon Web Services (AWS)', 'Prime Delivery & Media', 'Fulfillment by Amazon'],
    recentDevelopments:
      'Expanding regional fulfillment automation and AWS custom Graviton/Trainium silicon deployments for enterprise workloads.',
    financialSummary:
      'Publicly listed on NASDAQ (ticker: AMZN), with AWS operating income serving as a major profitability driver alongside retail advertising.',
    editorialStrengths: [
      'Unmatched fulfillment speed and reverse-logistics reliability in North America and Europe.',
      'AWS remains one of the broadest cloud infrastructure ecosystems worldwide.',
    ],
    editorialLimitations: [
      'Third-party marketplace quality requires buyer diligence against unverified resellers.',
      'Intense scrutiny over warehouse labor conditions and merchant fee structures.',
    ],
    publicFeedbackSummary:
      'Shoppers appreciate Prime shipping convenience and straightforward returns; independent sellers often note rising advertising costs and competitive marketplace fees.',
    sourceLinks: [
      { label: 'About Amazon', url: 'https://www.aboutamazon.com/' },
      { label: 'Amazon Investor Relations', url: 'https://ir.aboutamazon.com/' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'toyota-motor',
    name: 'Toyota Motor Corporation',
    shortMark: 'TM',
    ticker: 'TM',
    industry: 'Automobile',
    country: 'Japan',
    founded: '1937',
    headquarters: 'Toyota City, Aichi, Japan',
    website: 'https://global.toyota/',
    investorUrl: 'https://global.toyota/en/ir/',
    overview:
      'World-leading automotive manufacturer renowned for hybrid-electric powertrains, lean manufacturing (Toyota Production System), and broad passenger and commercial vehicle lines.',
    products: ['Corolla, Camry & Prius Hybrids', 'Land Cruiser & Hilux', 'Lexus Luxury Division', 'Commercial & Mobility Tech'],
    recentDevelopments:
      'Scaling multi-pathway electrification combining high-efficiency hybrids, plug-in hybrids, and next-generation battery EV platforms.',
    financialSummary:
      'Listed on the Tokyo Stock Exchange and NYSE (ADR ticker: TM), operating across Asia, North America, Europe, and Pakistan (Indus Motor Company assembly).',
    editorialStrengths: [
      'Industry benchmark for mechanical reliability, resale value, and hybrid fuel economy.',
      'Extensive global parts availability and service networks, including strong presence in South Asia and the Middle East.',
    ],
    editorialLimitations: [
      'Historically cautious rollout of pure battery electric models compared with specialized EV rivals.',
      'Cabin infotainment and interior styling in entry trims can feel conservative.',
    ],
    publicFeedbackSummary:
      'Long-term drivers emphasize low unscheduled maintenance costs and strong hybrid real-world fuel efficiency, while enthusiasts occasionally note modest acceleration in base models.',
    sourceLinks: [
      { label: 'Toyota Global', url: 'https://global.toyota/' },
      { label: 'Indus Motor Pakistan', url: 'https://www.toyota-indus.com/' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'meezan-bank',
    name: 'Meezan Bank Limited',
    shortMark: 'MEBL',
    ticker: 'MEBL.KA',
    industry: 'Banking & Finance',
    country: 'Pakistan',
    founded: '1997',
    headquarters: 'Karachi, Pakistan',
    website: 'https://www.meezanbank.com/',
    investorUrl: 'https://www.meezanbank.com/financial-information/',
    overview:
      'Pakistan’s largest Islamic commercial bank providing Shariah-compliant retail banking, corporate financing, trade finance, remittance services, and digital mobile banking.',
    products: ['Asaan & Current Accounts', 'Shariah Home & Car Finance', 'Roshan Digital Account', 'Corporate & SME Banking'],
    recentDevelopments:
      'Broadening branch footprint above 1,000 nationwide branches and upgrading Raast/IBFT instant digital payment infrastructure.',
    financialSummary:
      'Listed on the Pakistan Stock Exchange (ticker: MEBL.KA). Recognized among Pakistan’s largest banks by deposit base and market capitalization.',
    editorialStrengths: [
      'Wide nationwide branch and ATM coverage paired with clean mobile banking usability.',
      'Dedicated Shariah supervisory framework attracting faith-conscious retail and business depositors.',
    ],
    editorialLimitations: [
      'High footfall in urban branches during salary and billing cycles can cause queue wait times.',
      'International card e-commerce limits follow State Bank of Pakistan foreign-exchange regulations.',
    ],
    publicFeedbackSummary:
      'Customers commonly commend app stability for Raast transfers and bill payments, while occasionally requesting faster telephone helpline turnaround during peak hours.',
    sourceLinks: [
      { label: 'Meezan Bank Official', url: 'https://www.meezanbank.com/' },
      { label: 'State Bank of Pakistan', url: 'https://www.sbp.org.pk/' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'systems-limited',
    name: 'Systems Limited',
    shortMark: 'SYS',
    ticker: 'SYS.KA',
    industry: 'Technology',
    country: 'Pakistan',
    founded: '1977',
    headquarters: 'Lahore, Pakistan',
    website: 'https://www.systemsltd.com/',
    investorUrl: 'https://www.systemsltd.com/investors',
    overview:
      'Pakistan’s pioneering IT export, enterprise digital transformation, cloud consulting, BPO, and fintech engineering firm serving North America, Europe, and Middle East clients.',
    products: ['Enterprise ERP & Cloud Consulting', 'AI & Data Engineering', 'Banking & Telco Systems', 'Digital Commerce & BPO'],
    recentDevelopments:
      'Expanding Middle East banking modernization partnerships and AI-assisted enterprise software delivery hubs.',
    financialSummary:
      'Publicly listed on the Pakistan Stock Exchange (ticker: SYS.KA) and a leading export earner in Pakistan’s technology sector.',
    editorialStrengths: [
      'Diversified export revenues across GCC, North American, and European enterprise clients.',
      'Nearly five decades of institutional track record in software engineering and financial technology.',
    ],
    editorialLimitations: [
      'Talent retention competition against direct remote international employers.',
      'Margin sensitivity to domestic inflation and currency fluctuations.',
    ],
    publicFeedbackSummary:
      'Enterprise clients recognize domain experience in banking and retail modernization, while early-career engineers view it as a structured training ground with competitive project exposure.',
    sourceLinks: [
      { label: 'Systems Limited Official', url: 'https://www.systemsltd.com/' },
      { label: 'Investor Relations', url: 'https://www.systemsltd.com/investors' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'jazz-pakistan',
    name: 'Jazz (PMCL / VEON Group)',
    shortMark: 'JAZZ',
    industry: 'Telecommunications',
    country: 'Pakistan',
    founded: '1994',
    headquarters: 'Islamabad, Pakistan',
    website: 'https://jazz.com.pk/',
    overview:
      'Pakistan’s largest cellular network operator and digital services provider, also operating the widely used JazzCash mobile wallet and fintech platform.',
    products: ['4G LTE Mobile & Broadband', 'JazzCash Mobile Wallet', 'Tamasha Digital Media', 'Enterprise Cloud & IoT'],
    recentDevelopments:
      'Transitioning into a digital operator model combining telecom connectivity, mobile payments, and cloud enterprise services under parent VEON.',
    financialSummary:
      'Wholly owned operating subsidiary of VEON Ltd. (NASDAQ: VEON); financial disclosures appear in VEON quarterly earnings reports and PTA industry statistics.',
    editorialStrengths: [
      'Broad 4G population footprint across urban and rural corridors in Pakistan.',
      'JazzCash ecosystem enables everyday utility bill payments, merchant QR transfers, and freelancing inflows.',
    ],
    editorialLimitations: [
      'Network congestion can affect evening mobile data speeds in high-density neighborhoods.',
      'Frequent bundle price adjustments linked to telecom taxation and energy costs.',
    ],
    publicFeedbackSummary:
      'Subscribers value JazzCash wallet convenience and highway coverage, while often comparing data bundle pricing and requesting consistent evening 4G throughput.',
    sourceLinks: [
      { label: 'Jazz Official', url: 'https://jazz.com.pk/' },
      { label: 'VEON Investor Center', url: 'https://www.veon.com/' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'shopify-inc',
    name: 'Shopify Inc.',
    shortMark: 'SHOP',
    ticker: 'SHOP',
    industry: 'E-commerce',
    country: 'Canada',
    founded: '2006',
    headquarters: 'Ottawa, Ontario, Canada',
    website: 'https://www.shopify.com/',
    investorUrl: 'https://investors.shopify.com/',
    overview:
      'Global commerce infrastructure platform enabling independent merchants and enterprise brands to build online stores, process payments, and manage multi-channel inventory.',
    products: ['Online Storefront Builder', 'Shopify Payments & POS', 'Checkout & Fulfillment Network', 'Enterprise Commerce Plus'],
    recentDevelopments:
      'Focused on software-led commerce infrastructure, cross-border tax/duty tools, and AI storefront assistants after divesting internal freight logistics.',
    financialSummary:
      'Publicly listed on NYSE and TSX (ticker: SHOP), serving millions of businesses globally.',
    editorialStrengths: [
      'Fast launch workflow for independent stores with reliable hosting and high-converting checkout.',
      'Extensive third-party app marketplace for localized shipping and marketing.',
    ],
    editorialLimitations: [
      'Monthly recurring subscription plus third-party app add-ons can raise total operating costs for small merchants.',
      'Shopify Payments is not directly available in all countries, requiring external payment gateways.',
    ],
    publicFeedbackSummary:
      'Store owners highlight ease of setup and uptime during peak sales events, while noting that specialized customizations often require paid plugins or Liquid development.',
    sourceLinks: [
      { label: 'Shopify Official', url: 'https://www.shopify.com/' },
      { label: 'Shopify Investors', url: 'https://investors.shopify.com/' },
    ],
    lastReviewed: '2026-11-24',
  },
  {
    slug: 'stripe-inc',
    name: 'Stripe, Inc.',
    shortMark: 'STRP',
    industry: 'Startups & Fintech',
    country: 'United States / Ireland',
    founded: '2010',
    headquarters: 'South San Francisco & Dublin',
    website: 'https://stripe.com/',
    overview:
      'Global financial infrastructure platform powering online payments, recurring billing, fraud prevention, and treasury APIs for internet businesses from startups to Fortune 500 enterprises.',
    products: ['Payments & Checkout API', 'Stripe Billing & Invoicing', 'Connect Marketplaces', 'Radar Fraud Prevention'],
    recentDevelopments:
      'Expanding multi-currency settlement, AI agent commerce tooling, and global instant payout capabilities.',
    financialSummary:
      'Privately held fintech company processing over a trillion dollars in annual payment volume across 45+ supported countries.',
    editorialStrengths: [
      'Developer-first API documentation and clean webhook architecture.',
      'Built-in support for global cards, Apple Pay, Google Pay, SEPA, and localized payment methods.',
    ],
    editorialLimitations: [
      'Direct merchant onboarding is not yet available in every emerging market, including Pakistan without foreign entity registration.',
      'Automated risk holds can temporarily pause payouts if sudden chargebacks or compliance reviews occur.',
    ],
    publicFeedbackSummary:
      'Software teams praise Stripe documentation and sandbox testing tools; small startups occasionally emphasize the importance of clear dispute management and verifying supported regions early.',
    sourceLinks: [
      { label: 'Stripe Official', url: 'https://stripe.com/' },
      { label: 'Stripe Global Availability', url: 'https://stripe.com/global' },
    ],
    lastReviewed: '2026-11-24',
  },
];
