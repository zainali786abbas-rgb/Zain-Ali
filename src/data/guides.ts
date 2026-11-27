import { GuideCardItem } from '../types';

export const BUSINESS_GUIDES: GuideCardItem[] = [
  {
    id: 'biz-global-economy',
    title: 'Global Economy & Trade Corridors',
    subcategory: 'Global Economy',
    summary:
      'How cross-border supply chains, shipping routes, and central bank policy shape global growth and consumer prices.',
    keyFacts: [
      'IMF & World Bank track real GDP growth, inflation, and trade balances across 190+ economies.',
      'Container shipping rates and energy benchmarks act as early indicators of goods inflation.',
    ],
    details: [
      'International trade connects manufacturing hubs in East and South Asia with consumer markets in Europe, the Middle East, and North America.',
      'Shifts in tariffs, port congestion, or energy costs directly affect import prices for electronics, machinery, and food.',
    ],
    officialSource: 'IMF World Economic Outlook',
    officialUrl: 'https://www.imf.org/en/Publications/WEO',
    lastVerified: '2026-11-01',
  },
  {
    id: 'biz-pakistan-economy',
    title: 'Pakistan Economy & Key Indicators',
    subcategory: 'Pakistan Economy',
    summary:
      'Understanding remittances, textile exports, State Bank policy rates, and agricultural output in Pakistan.',
    keyFacts: [
      'Worker remittances from UAE, Saudi Arabia, UK, and US remain a vital pillar of foreign exchange.',
      'Textiles, IT services, and agriculture (wheat, rice, cotton) anchor domestic employment and exports.',
    ],
    details: [
      'Industrial cities such as Faisalabad, Sialkot, Lahore, and Karachi drive manufacturing, apparel exports, and commercial services.',
      'Tracking official policy rate announcements from the State Bank of Pakistan helps businesses plan borrowing costs.',
    ],
    officialSource: 'State Bank of Pakistan',
    officialUrl: 'https://www.sbp.org.pk/',
    lastVerified: '2026-11-15',
  },
  {
    id: 'biz-interest-rates',
    title: 'Interest Rates & Banking Essentials',
    subcategory: 'Banking & Rates',
    summary:
      'How central bank benchmark rates influence savings accounts, business credit, mortgages, and currency stability.',
    keyFacts: [
      'Higher policy rates cool borrowing and inflation; lower rates encourage business expansion.',
      'Compare Annual Percentage Rate (APR) and compounding frequency when evaluating loans or deposits.',
    ],
    details: [
      'Commercial banks price business loans and consumer financing above the central bank benchmark rate.',
      'Always read prepayment terms, processing fees, and Islamic vs. conventional financing structures before signing.',
    ],
  },
  {
    id: 'biz-small-business',
    title: 'Small Business Ideas & Entrepreneurship',
    subcategory: 'Entrepreneurship',
    summary:
      'Low-overhead service and digital business models suited for modern local and international clients.',
    keyFacts: [
      'Service businesses (accounting, web engineering, digital marketing, logistics coordination) require low upfront capital.',
      'Niche e-commerce and B2B wholesale supply work best when paired with reliable fulfillment.',
    ],
    details: [
      'Focus on repeat B2B or household demand rather than one-off trends.',
      'Use clean digital invoicing and separate business cash reserves for at least 3 months of operating expenses.',
    ],
  },
  {
    id: 'biz-employment-trends',
    title: 'Global Employment & Remote Work Shifts',
    subcategory: 'Employment Trends',
    summary:
      'Growing demand in software engineering, data operations, renewable energy technicians, healthcare, and trades.',
    keyFacts: [
      'Cross-border remote roles continue expanding in engineering, design, customer operations, and finance.',
      'Digital literacy and clear English business communication remain top differentiators.',
    ],
    details: [
      'Employers increasingly prioritize verifiable work portfolios and problem-solving speed alongside formal degrees.',
    ],
    officialSource: 'ILO World Employment & Social Outlook',
    officialUrl: 'https://www.ilo.org/',
    lastVerified: '2026-11-01',
  },
  {
    id: 'biz-inflation-guide',
    title: 'Inflation & Household Purchasing Power',
    subcategory: 'Inflation Updates',
    summary:
      'How CPI baskets work and practical ways households track real monthly cost changes.',
    keyFacts: [
      'Food and energy carry high weight in developing economy CPI baskets.',
      'Comparing annual percentage change helps separate seasonal spikes from persistent trends.',
    ],
    details: [
      'Review official Pakistan Bureau of Statistics (PBS) weekly SPI and monthly CPI bulletins for verified domestic price indices.',
    ],
    officialSource: 'Pakistan Bureau of Statistics',
    officialUrl: 'https://www.pbs.gov.pk/',
    lastVerified: '2026-11-10',
  },
];

export const TECH_GUIDES: GuideCardItem[] = [
  {
    id: 'tech-ai-models',
    title: 'Artificial Intelligence & Practical Workflows',
    subcategory: 'Artificial Intelligence',
    summary:
      'Understanding foundation models, local vs. cloud inference, and practical prompt patterns for daily work.',
    keyFacts: [
      'Modern multimodal AI handles text, images, code, and structured spreadsheets in a single workflow.',
      'Always fact-check medical, legal, and financial outputs against primary official sources.',
    ],
    details: [
      'Clear context, concrete examples, and defined output formats improve accuracy across every AI assistant.',
    ],
  },
  {
    id: 'tech-ai-tools',
    title: 'Essential AI & Productivity Software Directory',
    subcategory: 'AI Tools',
    summary:
      'Categories of dependable tools for writing, coding, research synthesis, transcription, and design.',
    keyFacts: [
      'Coding assistants accelerate boilerplate, debugging, and unit test creation.',
      'Transcription and note tools convert lectures and meetings into searchable summaries.',
    ],
    details: [
      'Evaluate privacy policies before uploading proprietary company documents or client records into any cloud tool.',
    ],
  },
  {
    id: 'tech-smartphones-laptops',
    title: 'Smartphones & Laptops Buying Checklist',
    subcategory: 'Hardware Guides',
    summary:
      'What actually matters when choosing a reliable phone or laptop: RAM, SSD speed, battery longevity, and update support.',
    keyFacts: [
      'Prioritize 16 GB RAM and NVMe SSD storage on laptops intended for 4+ years of study or work.',
      'Check official OS security update commitment length before purchasing mid-range smartphones.',
    ],
    details: [
      'Screen brightness (nits) and repairability matter more for daily comfort than peak synthetic benchmarks.',
    ],
  },
  {
    id: 'tech-cybersecurity',
    title: 'Cybersecurity Awareness & Account Protection',
    subcategory: 'Cybersecurity',
    summary:
      'Essential steps against phishing, SIM-swap fraud, weak passwords, and public Wi-Fi risks.',
    keyFacts: [
      'Use unique passwords stored in a password manager plus authenticator-app 2FA.',
      'Never share one-time verification codes (OTPs) with anyone calling on phone or messaging apps.',
    ],
    details: [
      'Keep automatic security updates enabled on Windows, macOS, Android, iOS, and your primary browser.',
    ],
  },
  {
    id: 'tech-software-comparisons',
    title: 'Open-Source vs. Commercial Software Guide',
    subcategory: 'Software & Applications',
    summary:
      'Trusted free open-source alternatives for office suites, photo editing, PDF tools, and video production.',
    keyFacts: [
      'LibreOffice, GIMP, Inkscape, OBS Studio, VLC, and Audacity offer capable zero-cost tools.',
      'Verify official project domains before downloading installers to avoid bundled adware.',
    ],
    details: [
      'Open-source software avoids recurring subscription lock-in and works reliably offline.',
    ],
  },
  {
    id: 'tech-tutorials',
    title: 'Digital Literacy & Everyday Tech Tutorials',
    subcategory: 'Technology Tutorials',
    summary:
      'Practical skills: cloud backups, PDF compression, spreadsheet formulas, and keyboard shortcuts.',
    keyFacts: [
      'Follow the 3-2-1 backup rule: 3 copies, 2 media types, 1 offsite or cloud copy.',
      'Mastering basic spreadsheet lookups and pivot tables saves hours weekly across almost any office job.',
    ],
    details: [
      'Explore our browser-side Daily Life Tools for quick text, unit, and financial calculations without installing apps.',
    ],
  },
];

export const EDUCATION_GUIDES: GuideCardItem[] = [
  {
    id: 'edu-online-learning',
    title: 'Free Open University & Academic Portals',
    subcategory: 'Online Learning',
    summary:
      'Verified zero-cost courses from MIT OpenCourseWare, Khan Academy, OpenLearn, and audit tracks.',
    keyFacts: [
      'MIT OCW offers full syllabi, problem sets, and lecture videos across engineering, economics, and science.',
      'Khan Academy covers K-12 math, physics, chemistry, and SAT prep free worldwide.',
    ],
    details: [
      'Note: Free audit modes provide full video/reading access; verified certificates usually carry optional fees unless financial aid is approved.',
    ],
    officialSource: 'MIT OpenCourseWare',
    officialUrl: 'https://ocw.mit.edu/',
    lastVerified: '2026-11-12',
    badgeLabel: 'Verified Portal',
  },
  {
    id: 'edu-scholarships',
    title: 'International & National Scholarship Portals',
    subcategory: 'Scholarships',
    summary:
      'Official government and university scholarship directories—always confirm deadlines directly on official portals.',
    keyFacts: [
      'HEC Pakistan lists official foreign & domestic merit scholarships for Pakistani students.',
      'Chevening (UK), Fulbright, DAAD (Germany), and Erasmus Mundus (EU) publish annual official cycles.',
    ],
    details: [
      'Warning: Never pay private agents claiming guaranteed scholarship selection. Official scholarship applications are submitted directly through government or university portals.',
    ],
    officialSource: 'HEC Pakistan Scholarships',
    officialUrl: 'https://www.hec.gov.pk/',
    lastVerified: '2026-11-15',
    badgeLabel: 'Official Announcement Directory',
  },
  {
    id: 'edu-programming',
    title: 'Programming & Computer Science Roadmaps',
    subcategory: 'Programming',
    summary:
      'Structured free curricula to learn HTML/CSS, TypeScript, Python, SQL, and software architecture.',
    keyFacts: [
      'Harvard CS50x, freeCodeCamp, and The Odin Project provide complete project-based paths.',
      'MDN Web Docs serves as the authoritative reference for modern web standards.',
    ],
    details: [
      'Build 3–4 original small projects and document them clearly on GitHub rather than collecting tutorial certificates.',
    ],
    officialSource: 'freeCodeCamp',
    officialUrl: 'https://www.freecodecamp.org/',
    lastVerified: '2026-11-10',
    badgeLabel: 'Free Curriculum',
  },
  {
    id: 'edu-english',
    title: 'English Proficiency & Workplace Communication',
    subcategory: 'English Learning',
    summary:
      'Free grammar, listening, pronunciation, and professional email writing resources.',
    keyFacts: [
      'BBC Learning English and British Council offer free graded lessons from beginner to advanced.',
      'Reading quality international journalism aloud for 15 minutes daily improves fluency and vocabulary.',
    ],
    details: [
      'General Guidance: Focus on clear, concise sentences over overly complex vocabulary in workplace writing.',
    ],
    officialSource: 'BBC Learning English',
    officialUrl: 'https://www.bbc.co.uk/learningenglish',
    lastVerified: '2026-11-10',
    badgeLabel: 'Free Resource',
  },
  {
    id: 'edu-career-interview',
    title: 'Job Search & Interview Preparation',
    subcategory: 'Career Guidance',
    summary:
      'Actionable advice for CV formatting, portfolio curation, and STAR behavioral interviews.',
    keyFacts: [
      'Tailor the top third of your CV to match the specific role requirements.',
      'Prepare 4 concise stories showing problem solving, teamwork, ownership, and learning from mistakes.',
    ],
    details: [
      'General Educational Advice: Avoid paying for unverified job placement promises; use established company career pages and verified networks.',
    ],
    badgeLabel: 'Career Advice',
  },
  {
    id: 'edu-study-tips',
    title: 'Evidence-Based Study & Exam Techniques',
    subcategory: 'Study Tips',
    summary:
      'Active recall, spaced repetition, and focused 45-minute study blocks for better long-term retention.',
    keyFacts: [
      'Testing yourself without looking at notes (active recall) outperforms passive re-reading.',
      'Spaced repetition over days beats last-night cramming.',
    ],
    details: [
      'General Study Advice: Summarize each chapter in your own words from memory before checking the textbook.',
    ],
    badgeLabel: 'Study Advice',
  },
];

export const TRAVEL_GUIDES: GuideCardItem[] = [
  {
    id: 'travel-visa-verification',
    title: 'Official Visa & Entry Rule Verification',
    subcategory: 'Visa Information',
    summary:
      'How to verify current visa, e-visa, and passport validity requirements directly before booking flights.',
    keyFacts: [
      'Check passport 6-month validity and transit visa requirements before purchasing tickets.',
      'Always rely on official embassy, foreign ministry, or IATA Timatic portals for binding entry rules.',
    ],
    details: [
      'Visa policies change at short notice based on bilateral agreements. Verify fees and document checklists directly with the destination country immigration portal.',
    ],
    officialSource: 'IATA Travel Centre (Official Airline Rules)',
    officialUrl: 'https://www.iatatravelcentre.com/',
    lastVerified: '2026-11-20',
  },
  {
    id: 'travel-popular-destinations',
    title: 'Popular International & Regional Hubs',
    subcategory: 'Country & City Guides',
    summary:
      'Practical orientation for Dubai, Riyadh, London, Istanbul, Singapore, Tokyo, and Northern Pakistan.',
    keyFacts: [
      'Check local weather seasons, public transit cards, and electrical plug adapters ahead of arrival.',
      'Local SIM or eSIM activation at arrival airports simplifies maps and ride-hailing.',
    ],
    details: [
      'Use our Global Weather and Currency Converter pages to check real-time temperatures and exchange rates for your destination city.',
    ],
  },
  {
    id: 'travel-flights-hotels',
    title: 'Smart Flight & Accommodation Planning',
    subcategory: 'Flights & Hotels',
    summary:
      'How to compare refundable rates, baggage allowances, airport transfers, and neighborhood safety.',
    keyFacts: [
      'Compare total ticket price including checked bags and seat selection rather than base fare alone.',
      'Book accommodations near reliable rail or metro corridors to save daily transit costs.',
    ],
    details: [
      'Note: Live airline seat inventory requires direct airline or GDS booking engines; always verify cancellation windows carefully.',
    ],
  },
  {
    id: 'lifestyle-nutrition',
    title: 'Food, Hydration & Everyday Nutrition',
    subcategory: 'Food & Nutrition',
    summary:
      'Practical daily nutrition habits aligned with World Health Organization balanced diet guidance.',
    keyFacts: [
      'Prioritize vegetables, fruits, whole grains, lentils, nuts, and lean protein across daily meals.',
      'Limit excess free sugars, trans fats, and high-sodium packaged snacks.',
    ],
    details: [
      'Pair balanced meals with regular daily movement and adequate hydration based on local climate.',
    ],
    officialSource: 'WHO Healthy Diet Fact Sheet',
    officialUrl: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
    lastVerified: '2026-11-05',
  },
  {
    id: 'lifestyle-home-living',
    title: 'Home & Living: Energy Efficiency & Organization',
    subcategory: 'Home & Living',
    summary:
      'Simple home improvements to lower utility bills, improve indoor air quality, and keep spaces organized.',
    keyFacts: [
      'Cleaning AC filters monthly and sealing window drafts meaningfully cuts summer cooling and winter heating loads.',
      'LED lighting and unplugging standby electronics reduce baseline electricity consumption.',
    ],
    details: [
      'Create a simple quarterly home maintenance checklist covering plumbing seals, electrical safety breakers, and emergency supplies.',
    ],
  },
  {
    id: 'lifestyle-productivity',
    title: 'Personal Productivity & Digital Balance',
    subcategory: 'Personal Productivity',
    summary:
      'Calm daily planning frameworks to protect deep focus, reduce screen fatigue, and keep routines steady.',
    keyFacts: [
      'Plan tomorrow’s top 3 priorities before finishing work each evening.',
      'Protect morning focus from reactive messaging whenever possible.',
    ],
    details: [
      'Read our dedicated productivity guide in the Articles Knowledge Hub for step-by-step templates.',
    ],
  },
];
