export type MarketRegionFilter =
  | 'Global Markets'
  | 'Pakistan'
  | 'United States'
  | 'United Kingdom'
  | 'United Arab Emirates'
  | 'Saudi Arabia'
  | 'India';

export const MARKET_REGIONS: MarketRegionFilter[] = [
  'Global Markets',
  'Pakistan',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Saudi Arabia',
  'India',
];

export interface MarketCategorySpec {
  slug: string;
  name: string;
  shortTitle: string;
  tagline: string;
  poster: string;
  posterAlt: string;
  regions: MarketRegionFilter[];
  keywords: string[];
  primarySymbol: string;
  chartSymbols: Array<{ symbol: string; label: string }>;
  overview: string;
  distinctionNote: string;
  factors: string[];
  newsMatchTerms: string[];
  relatedSlugs: string[];
}

export const MARKET_CATEGORIES: MarketCategorySpec[] = [
  {
    slug: 'gold',
    name: 'Gold Market',
    shortTitle: '24K, 22K, 21K & 18K Bullion',
    tagline: 'International XAU/USD spot futures paired with spot-derived Pakistan 24K, 22K, 21K, and 18K rates per gram, 10g, and tola.',
    poster: '/src/assets/images/poster_gold_market_1795785212489.jpg',
    posterAlt: '24K fine gold bullion bars and minted gold coins on dark obsidian stone',
    regions: ['Global Markets', 'Pakistan', 'United States', 'United Kingdom', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['gold', '24k', '22k', '21k', '18k', 'tola', 'bullion', 'sarafa', 'xau', 'sovereign'],
    primarySymbol: 'GC=F',
    chartSymbols: [
      { symbol: 'GC=F', label: 'Gold Futures (GC=F)' },
      { symbol: 'PL=F', label: 'Platinum (PL=F)' },
      { symbol: 'PA=F', label: 'Palladium (PA=F)' },
    ],
    overview:
      'Gold serves both as an international reserve commodity priced in US dollars per troy ounce (31.1035 grams) and as a widely traded household store of value across South Asia and the Middle East in 24K, 22K, 21K, and 18K purities.',
    distinctionNote:
      'International quotes show COMEX/spot futures in USD per troy ounce. Pakistan PKR values per gram and per tola (11.6638g) are transparently derived from international XAU/USD × live USD/PKR; retail Sarafa jewelry shops also add local bullion premiums and making charges.',
    factors: [
      'US Federal Reserve real interest rates and US Treasury bond yields',
      'US Dollar Index strength and local currency exchange rates (USD/PKR, USD/INR, USD/GBP)',
      'Central bank gold reserve accumulation and sovereign diversification',
      'Geopolitical uncertainty, inflation hedging, and seasonal wedding jewelry demand',
    ],
    newsMatchTerms: ['gold', 'bullion', 'precious metal', 'xau', 'jewel'],
    relatedSlugs: ['silver', 'forex', 'bonds'],
  },
  {
    slug: 'silver',
    name: 'Silver Market',
    shortTitle: 'Per Gram, Ounce & Kilogram',
    tagline: 'Global silver spot benchmark (XAG/USD) alongside derived PKR pricing per gram, troy ounce, tola, and kilogram.',
    poster: '/src/assets/images/poster_silver_market_1795785213239.jpg',
    posterAlt: 'Fine 999 silver bullion bars and minted coins on dark charcoal slate',
    regions: ['Global Markets', 'Pakistan', 'United States', 'United Kingdom', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['silver', 'chandi', 'xag', 'gram', 'kilogram', 'tola', 'ounce', 'bullion'],
    primarySymbol: 'SI=F',
    chartSymbols: [
      { symbol: 'SI=F', label: 'Silver Futures (SI=F)' },
      { symbol: 'GC=F', label: 'Gold Futures (GC=F)' },
    ],
    overview:
      'Silver bridges precious metals and industrial manufacturing. Unlike gold, more than half of annual silver demand comes from solar photovoltaic panels, electronics, EV wiring, and medical applications alongside investment bars and coins.',
    distinctionNote:
      'International pricing reflects COMEX Silver Futures in USD per troy ounce. Local PKR per-gram, per-tola, and per-kilogram figures are mathematically derived using live USD/PKR without fabricated local premiums.',
    factors: [
      'Solar panel manufacturing expansion and industrial electronics demand',
      'Gold-to-silver price ratio and precious-metal investment flows',
      'USD strength, Treasury yields, and global inflation expectations',
      'Primary mine supply and base-metal byproduct output (copper, lead, zinc)',
    ],
    newsMatchTerms: ['silver', 'bullion', 'precious metal', 'solar', 'mining'],
    relatedSlugs: ['gold', 'industrial-metals', 'forex'],
  },
  {
    slug: 'crude-oil',
    name: 'Crude Oil Market',
    shortTitle: 'Brent Crude & WTI Benchmarks',
    tagline: 'International Brent and WTI crude oil barrel benchmarks tracking global energy supply, OPEC+ output, and transport costs.',
    poster: '/src/assets/images/poster_crude_oil_1795785213208.jpg',
    posterAlt: 'Crude oil barrels before an illuminated petrochemical refinery at twilight',
    regions: ['Global Markets', 'Pakistan', 'United States', 'United Kingdom', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['oil', 'crude', 'brent', 'wti', 'opec', 'barrel', 'petroleum', 'energy'],
    primarySymbol: 'BZ=F',
    chartSymbols: [
      { symbol: 'BZ=F', label: 'Brent Crude (BZ=F)' },
      { symbol: 'CL=F', label: 'WTI Crude (CL=F)' },
    ],
    overview:
      'Brent Crude (North Sea benchmark) prices roughly two-thirds of internationally traded crude oil including imports into Pakistan, Europe, and Asia, while West Texas Intermediate (WTI) is the primary US onshore pricing benchmark.',
    distinctionNote:
      'International crude benchmarks trade in USD per barrel (159 litres) on ICE and NYMEX. Domestic pump fuel prices depend additionally on refining margins, freight insurance, exchange rates, and national petroleum levies.',
    factors: [
      'OPEC+ production quotas and spare output capacity in Saudi Arabia and the UAE',
      'Global refinery utilization, seasonal driving demand, and aviation traffic',
      'US Energy Information Administration (EIA) weekly commercial inventory draws',
      'Maritime shipping security across the Strait of Hormuz, Red Sea, and Suez Canal',
    ],
    newsMatchTerms: ['oil', 'crude', 'brent', 'wti', 'opec', 'energy', 'refinery'],
    relatedSlugs: ['fuel', 'natural-gas', 'forex'],
  },
  {
    slug: 'natural-gas',
    name: 'Natural Gas Market',
    shortTitle: 'Henry Hub & Global LNG',
    tagline: 'Global natural gas benchmark pricing per MMBtu affecting electricity generation, winter heating, fertilizer, and LNG cargoes.',
    poster: '/src/assets/images/poster_natural_gas_1795785213661.jpg',
    posterAlt: 'Industrial natural gas pipelines, gauges, and LNG facility at dusk',
    regions: ['Global Markets', 'Pakistan', 'United States', 'United Kingdom', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['natural gas', 'lng', 'rlng', 'henry hub', 'mmbtu', 'gas', 'energy', 'ogra'],
    primarySymbol: 'NG=F',
    chartSymbols: [
      { symbol: 'NG=F', label: 'Natural Gas (NG=F)' },
      { symbol: 'BZ=F', label: 'Brent Crude (BZ=F)' },
    ],
    overview:
      'Natural gas futures (Henry Hub) price North American pipeline gas in USD per Million British Thermal Units (MMBtu), serving as a foundational reference alongside oil-indexed LNG contracts used by power plants and industries worldwide.',
    distinctionNote:
      'Henry Hub futures reflect wholesale North American pipeline pricing. Imported Regasified LNG (RLNG) and domestic consumer gas tariffs in Pakistan (SNGPL/SSGCL) are separately notified by OGRA.',
    factors: [
      'Seasonal heating and summer cooling electricity demand in major economies',
      'US and European underground gas storage inventory levels',
      'Global LNG liquefaction export capacity and spot cargo competition in Asia/Europe',
      'Industrial fertilizer feedstock demand and renewable power intermittency',
    ],
    newsMatchTerms: ['gas', 'lng', 'rlng', 'energy', 'power', 'pipeline', 'ogra'],
    relatedSlugs: ['crude-oil', 'fuel', 'agriculture'],
  },
  {
    slug: 'vegetables',
    name: 'Vegetable Market',
    shortTitle: 'Tomato, Potato, Onion, Garlic & More',
    tagline: 'Live official wholesale mandi rates for tomato, potato, onion, garlic, ginger, and green chilli with city selector.',
    poster: '/src/assets/images/poster_vegetable_market_1795785213682.jpg',
    posterAlt: 'Fresh ripe tomatoes, potatoes, red onions, garlic, ginger, and green chillies in market crates',
    regions: ['Pakistan', 'Global Markets', 'India', 'United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'United States'],
    keywords: ['vegetable', 'sabzi', 'mandi', 'tomato', 'potato', 'onion', 'garlic', 'ginger', 'chilli', 'cauliflower', 'cabbage'],
    primarySymbol: 'ZW=F',
    chartSymbols: [
      { symbol: 'ZW=F', label: 'Agri Reference: Wheat (ZW=F)' },
      { symbol: 'ZC=F', label: 'Corn Benchmark (ZC=F)' },
    ],
    overview:
      'Daily vegetable prices fluctuate rapidly based on harvest arrivals, cold-storage stock releases, diesel transport freight, and regional weather disruptions. Wholesale auction rates (mandis) provide the transparent baseline before retail neighborhood markups.',
    distinctionNote:
      'Pakistan city rates are retrieved directly from the official Agriculture Marketing Information Service (AMIS Punjab) daily wholesale auction sheets (Rs/100kg and derived Rs/kg FQP). Neighborhood retail prices vary by transport and vendor margin. Non-Pakistan regional local mandi feeds are only displayed when verified open sources are available.',
    factors: [
      'Seasonal crop harvesting windows across Sindh, Punjab, Balochistan, and northern valleys',
      'Diesel transport freight rates between farm belts and urban wholesale mandis',
      'Cold storage electricity costs and cross-border import/export trade policies',
      'Heavy rain, heatwaves, or frost impacting perishable field yields',
    ],
    newsMatchTerms: ['food', 'vegetable', 'crop', 'inflation', 'tomato', 'onion', 'agriculture', 'mandi'],
    relatedSlugs: ['fruits', 'agriculture', 'food-commodities'],
  },
  {
    slug: 'fruits',
    name: 'Fruit Market',
    shortTitle: 'Apple, Banana, Mango, Orange & Grapes',
    tagline: 'Wholesale fruit market rates for apples, bananas, mangoes, oranges, and grapes with country & city comparison.',
    poster: '/src/assets/images/poster_fruit_market_1795785215130.jpg',
    posterAlt: 'Fresh red and green apples, bananas, golden mangoes, oranges, and grapes on dark slate',
    regions: ['Pakistan', 'Global Markets', 'India', 'United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'United States'],
    keywords: ['fruit', 'apple', 'banana', 'mango', 'orange', 'kinnow', 'grapes', 'mandi', 'harvest'],
    primarySymbol: 'SB=F',
    chartSymbols: [
      { symbol: 'SB=F', label: 'Agri Sweetener Benchmark (SB=F)' },
      { symbol: 'KC=F', label: 'Coffee Benchmark (KC=F)' },
    ],
    overview:
      'Orchard harvests shift dramatically across seasons: citrus (kinnow/orange) peaks in winter, apples and grapes move through cold storage across autumn and winter, while mangoes peak in summer months.',
    distinctionNote:
      'Pakistan wholesale rates are sourced from official AMIS Punjab daily mandi auction reports (per 100kg, per dozen for bananas, or per 100 pieces for oranges). Off-season crops legitimately show Unavailable rather than invented numbers.',
    factors: [
      'Seasonal orchard flowering, hailstorms, and summer heat intensity',
      'Export demand to Gulf, Central Asian, and European markets',
      'Cold-chain refrigeration costs and packaging material prices',
      'Fuel freight rates from Balochistan, KP, and southern Sindh orchards',
    ],
    newsMatchTerms: ['fruit', 'mango', 'citrus', 'harvest', 'agriculture', 'export', 'food'],
    relatedSlugs: ['vegetables', 'agriculture', 'food-commodities'],
  },
  {
    slug: 'stocks',
    name: 'Stock Market',
    shortTitle: 'PSX, NYSE, NASDAQ & Global Exchanges',
    tagline: 'Pakistan Stock Exchange (PSX KSE-100), US exchanges (NYSE/NASDAQ), European, and Asian equity benchmarks.',
    poster: '/src/assets/images/poster_stock_market_1795785215665.jpg',
    posterAlt: 'Institutional financial exchange screen displaying emerald and crimson candlestick market charts',
    regions: ['Global Markets', 'Pakistan', 'United States', 'United Kingdom', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['stock', 'stocks', 'psx', 'kse100', 'nyse', 'nasdaq', 'equities', 'shares', 'exchange'],
    primarySymbol: '^IXIC',
    chartSymbols: [
      { symbol: '^IXIC', label: 'NASDAQ Composite (^IXIC)' },
      { symbol: '^GSPC', label: 'S&P 500 (^GSPC)' },
      { symbol: '^DJI', label: 'Dow Jones (^DJI)' },
      { symbol: '^FTSE', label: 'FTSE 100 (^FTSE)' },
    ],
    overview:
      'Public equity exchanges connect corporate capital formation with global and domestic investors. Tracking both local benchmarks like PSX KSE-100 and major US/European exchanges illuminates corporate earnings cycles and capital flows.',
    distinctionNote:
      'PSX KSE-100 data is retrieved from the official Pakistan Stock Exchange Data Portal. International equity benchmarks reflect delayed/exchange-session market feeds labeled with local exchange timezones.',
    factors: [
      'Corporate quarterly earnings growth, dividend yields, and profit margins',
      'Central bank monetary policy rates (Federal Reserve, SBP, BoE, ECB)',
      'Foreign institutional portfolio inflows and currency stability',
      'Macroeconomic GDP growth, industrial output, and fiscal budgets',
    ],
    newsMatchTerms: ['stock', 'stocks', 'shares', 'psx', 'kse', 'nasdaq', 'nyse', 'wall street', 'earnings'],
    relatedSlugs: ['indices', 'bonds', 'forex'],
  },
  {
    slug: 'forex',
    name: 'Forex Market',
    shortTitle: 'USD, GBP, EUR, AED, SAR & PKR',
    tagline: 'Live interbank foreign exchange rates and historical trends across USD, PKR, GBP, EUR, AED, SAR, INR, and JPY.',
    poster: '/src/assets/images/poster_forex_market_1795785215595.jpg',
    posterAlt: 'International currency banknotes USD, EUR, and GBP arranged beside brass dividers on dark leather',
    regions: ['Global Markets', 'Pakistan', 'United States', 'United Kingdom', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['forex', 'currency', 'exchange', 'usd', 'pkr', 'gbp', 'eur', 'aed', 'sar', 'inr', 'remittance'],
    primarySymbol: 'DX-Y.NYB',
    chartSymbols: [
      { symbol: 'EURUSD=X', label: 'EUR / USD' },
      { symbol: 'GBPUSD=X', label: 'GBP / USD' },
      { symbol: 'PKR=X', label: 'USD / PKR' },
      { symbol: 'INR=X', label: 'USD / INR' },
    ],
    overview:
      'The foreign exchange market is the world’s largest liquid financial market, determining import costs, diaspora remittance values, travel budgets, and international trade competitiveness.',
    distinctionNote:
      'Displayed rates represent live interbank mid-market spot rates. Commercial bank counter rates, exchange company spreads, and remittance fees may differ slightly.',
    factors: [
      'Interest rate differentials between central banks (Fed, SBP, ECB, BoE)',
      'Trade balance, import energy bills, and foreign exchange reserve buffers',
      'Workers’ remittances and IMF/multilateral external financing inflows',
      'Inflation differentials and sovereign credit outlook',
    ],
    newsMatchTerms: ['currency', 'dollar', 'rupee', 'pkr', 'euro', 'pound', 'forex', 'sbp', 'fed', 'rate'],
    relatedSlugs: ['gold', 'bonds', 'stocks'],
  },
  {
    slug: 'crypto',
    name: 'Cryptocurrency Market',
    shortTitle: 'Bitcoin, Ethereum & Digital Assets',
    tagline: '24/7 live global USD spot prices and historical charts for Bitcoin, Ethereum, BNB, Solana, XRP, and Cardano.',
    poster: '/src/assets/images/poster_crypto_market_1795785216278.jpg',
    posterAlt: 'Matte black hardware security key and brushed anodized aluminum geometric blocks on dark slate',
    regions: ['Global Markets', 'United States', 'United Kingdom', 'United Arab Emirates', 'Pakistan', 'India'],
    keywords: ['crypto', 'cryptocurrency', 'bitcoin', 'btc', 'ethereum', 'eth', 'bnb', 'solana', 'sol', 'xrp', 'ada', 'blockchain'],
    primarySymbol: 'BTC-USD',
    chartSymbols: [
      { symbol: 'BTC-USD', label: 'Bitcoin (BTC-USD)' },
      { symbol: 'ETH-USD', label: 'Ethereum (ETH-USD)' },
      { symbol: 'SOL-USD', label: 'Solana (SOL-USD)' },
      { symbol: 'BNB-USD', label: 'BNB (BNB-USD)' },
      { symbol: 'XRP-USD', label: 'XRP (XRP-USD)' },
    ],
    overview:
      'Digital assets trade continuously 24 hours a day across global spot exchanges and regulated ETFs. Bitcoin dominates macro liquidity sentiment while smart-contract networks like Ethereum and Solana drive decentralized applications.',
    distinctionNote:
      'Quotes show 24/7 global USD spot pricing. Digital assets carry high volatility; users should verify local regulatory compliance in their jurisdiction before participating.',
    factors: [
      'Spot ETF institutional inflows and global dollar liquidity cycles',
      'Network protocol upgrades, staking yields, and transaction fee activity',
      'Regulatory clarity across US, EU (MiCA), UAE (VARA), and Asian jurisdictions',
      'Macro risk appetite and US Treasury real yield movements',
    ],
    newsMatchTerms: ['bitcoin', 'crypto', 'ethereum', 'blockchain', 'btc', 'digital asset', 'etf'],
    relatedSlugs: ['stocks', 'forex', 'gold'],
  },
  {
    slug: 'agriculture',
    name: 'Agricultural Commodities',
    shortTitle: 'Wheat, Rice, Corn, Cotton & Sugar',
    tagline: 'Global CBOT/ICE crop futures combined with official Pakistan wheat, basmati rice, and sugar wholesale mandi rates.',
    poster: '/src/assets/images/poster_agri_crops_1795785216866.jpg',
    posterAlt: 'Sunlit golden wheat field beside woven burlap sacks of basmati rice and yellow corn',
    regions: ['Global Markets', 'Pakistan', 'United States', 'India', 'United Kingdom'],
    keywords: ['agriculture', 'wheat', 'rice', 'basmati', 'corn', 'maize', 'cotton', 'sugar', 'crops', 'grain'],
    primarySymbol: 'ZW=F',
    chartSymbols: [
      { symbol: 'ZW=F', label: 'Wheat (ZW=F)' },
      { symbol: 'ZR=F', label: 'Rough Rice (ZR=F)' },
      { symbol: 'ZC=F', label: 'Corn (ZC=F)' },
      { symbol: 'CT=F', label: 'Cotton (CT=F)' },
    ],
    overview:
      'Staple agricultural crops underpin global food security and export earnings—especially wheat, basmati and non-basmati rice, cotton for textiles, and corn for feed and starch.',
    distinctionNote:
      'International futures trade on CBOT/ICE in US cents or USD per bushel/cwt/lb. Local Pakistan Wheat and Basmati Rice wholesale figures come from AMIS Punjab daily auctions.',
    factors: [
      'Monsoon rainfall, irrigation canal water availability, and El Niño/La Niña weather shifts',
      'Fertilizer (urea/DAP) and diesel irrigation input costs',
      'Export restrictions, government support prices, and strategic grain reserves',
      'Global textile mill demand (for cotton) and Black Sea shipping corridors (for wheat)',
    ],
    newsMatchTerms: ['wheat', 'rice', 'cotton', 'grain', 'crop', 'harvest', 'agriculture', 'food', 'sugar'],
    relatedSlugs: ['food-commodities', 'vegetables', 'fruits'],
  },
  {
    slug: 'fuel',
    name: 'Petrol & Diesel Market',
    shortTitle: 'Pakistan PSO & International Fuels',
    tagline: 'Live official Pakistan State Oil (PSO) Petrol & High-Speed Diesel rates paired with international RBOB Gasoline & ULSD futures.',
    poster: '/src/assets/images/poster_petrol_diesel_1795785217185.jpg',
    posterAlt: 'Modern architectural twilight highway fuel station with brushed steel petrol and diesel dispensers',
    regions: ['Pakistan', 'Global Markets', 'United States', 'United Kingdom', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['petrol', 'diesel', 'fuel', 'pso', 'ogra', 'gasoline', 'hsd', 'lpg', 'kerosene'],
    primarySymbol: 'RB=F',
    chartSymbols: [
      { symbol: 'RB=F', label: 'RBOB Gasoline Futures (RB=F)' },
      { symbol: 'HO=F', label: 'ULSD Diesel Futures (HO=F)' },
      { symbol: 'BZ=F', label: 'Brent Crude (BZ=F)' },
    ],
    overview:
      'Motor gasoline (petrol) and high-speed diesel directly drive commuting, agricultural machinery, freight logistics, and food distribution costs.',
    distinctionNote:
      'Pakistan domestic fuel prices (Premier Euro 5 Petrol, Hi-Cetane Diesel, Kerosene, LDO, LPG) are fetched from Pakistan State Oil (PSO) alongside OGRA notices. International benchmarks show NYMEX wholesale refined futures in USD per gallon.',
    factors: [
      'International Platts Arab Gulf refined product benchmarks and Brent crude prices',
      'USD/PKR exchange rate changes over the fortnightly import settlement window',
      'Government petroleum development levy (PDL) and customs duties',
      'Refinery crack spreads and seasonal agricultural harvesting diesel demand',
    ],
    newsMatchTerms: ['petrol', 'diesel', 'fuel', 'ogra', 'pso', 'gasoline', 'oil price'],
    relatedSlugs: ['crude-oil', 'natural-gas', 'vegetables'],
  },
  {
    slug: 'industrial-metals',
    name: 'Industrial Metals Market',
    shortTitle: 'Copper, Aluminum & Iron Ore',
    tagline: 'Global industrial bellwether prices for copper, aluminum, and 62% Fe iron ore driving construction, grids, and EVs.',
    poster: '/src/assets/images/poster_industrial_metals_1795785281106.jpg',
    posterAlt: 'Gleaming wound copper coils, machined aluminum billets, and raw iron ore blocks on steel workbench',
    regions: ['Global Markets', 'United States', 'United Kingdom', 'India', 'Pakistan'],
    keywords: ['industrial metals', 'copper', 'aluminum', 'aluminium', 'iron ore', 'steel', 'metal'],
    primarySymbol: 'HG=F',
    chartSymbols: [
      { symbol: 'HG=F', label: 'Copper (HG=F)' },
      { symbol: 'ALI=F', label: 'Aluminum (ALI=F)' },
      { symbol: 'TIO=F', label: 'Iron Ore 62% Fe (TIO=F)' },
    ],
    overview:
      'Copper ("Dr. Copper"), aluminum, and iron ore serve as real-time barometers of global manufacturing, electrical grid upgrades, construction, and electric-vehicle production.',
    distinctionNote:
      'Quotes reflect international exchange futures (COMEX Copper/Aluminum and SGX/COMEX Iron Ore). Local domestic steel rebar or scrap prices include import duties, energy smelting costs, and regional construction demand.',
    factors: [
      'Global manufacturing PMI readings and infrastructure stimulus spending',
      'Power-grid electrification, data-center expansion, and renewable transmission lines',
      'Mine labor disruptions in Chile/Peru and smelting energy costs for aluminum',
      'Global steel mill output and property construction activity in Asia',
    ],
    newsMatchTerms: ['copper', 'aluminum', 'iron', 'steel', 'metal', 'mining', 'manufacturing'],
    relatedSlugs: ['silver', 'crude-oil', 'indices'],
  },
  {
    slug: 'food-commodities',
    name: 'Food Commodities Market',
    shortTitle: 'Sugar, Cooking Oil, Coffee & Cocoa',
    tagline: 'Global soft & edible commodity prices for raw sugar, soybean/cooking oil, coffee, and cocoa plus local sugar mandi rates.',
    poster: '/src/assets/images/poster_food_commodities_1795785247402.jpg',
    posterAlt: 'Roasted coffee beans, cocoa pod, cane sugar crystals, and golden cooking oil carafe on dark slate',
    regions: ['Global Markets', 'Pakistan', 'United States', 'United Kingdom', 'India', 'United Arab Emirates'],
    keywords: ['food', 'sugar', 'cooking oil', 'soybean oil', 'palm oil', 'coffee', 'cocoa', 'soft commodities'],
    primarySymbol: 'SB=F',
    chartSymbols: [
      { symbol: 'SB=F', label: 'Sugar No. 11 (SB=F)' },
      { symbol: 'ZL=F', label: 'Soybean/Cooking Oil (ZL=F)' },
      { symbol: 'KC=F', label: 'Coffee C (KC=F)' },
      { symbol: 'CC=F', label: 'Cocoa (CC=F)' },
    ],
    overview:
      'Soft food commodities—sugar, edible vegetable oils, coffee, and cocoa—shape global grocery inflation, food manufacturing margins, and household kitchen budgets.',
    distinctionNote:
      'International quotes track ICE/CBOT futures. Pakistan Sugar wholesale auction pricing is also retrieved from AMIS Punjab alongside international edible-oil benchmarks.',
    factors: [
      'Brazilian sugarcane harvest crush and Indian sugar export policy',
      'West African cocoa climate conditions and South American coffee yields',
      'Global palm oil and soybean oil biofuel blending mandates',
      'Container shipping freight rates and import currency exchange costs',
    ],
    newsMatchTerms: ['sugar', 'coffee', 'cocoa', 'oil', 'food', 'grocery', 'inflation'],
    relatedSlugs: ['agriculture', 'vegetables', 'fruits'],
  },
  {
    slug: 'bonds',
    name: 'Bonds & Government Securities',
    shortTitle: 'US Treasury Yields & Sovereign Debt',
    tagline: 'Official US Department of the Treasury daily yield curve (1M–30Y) plus live sovereign bond yield benchmarks.',
    poster: '/src/assets/images/poster_bonds_treasury_1795785280786.jpg',
    posterAlt: 'Monumental classical limestone treasury columns illuminated at dusk',
    regions: ['Global Markets', 'United States', 'United Kingdom', 'Pakistan', 'India'],
    keywords: ['bonds', 'treasury', 'yield', 'yields', 'government securities', 'pib', 'tbill', 'interest rate'],
    primarySymbol: 'US10Y_TREASURY',
    chartSymbols: [
      { symbol: 'US10Y_TREASURY', label: 'US Treasury 10Y Official Yield' },
      { symbol: '^TNX', label: 'US 10Y Benchmark (^TNX)' },
      { symbol: '^TYX', label: 'US 30Y Benchmark (^TYX)' },
      { symbol: '^FVX', label: 'US 5Y Benchmark (^FVX)' },
    ],
    overview:
      'Government bond yields establish the risk-free baseline used to price mortgages, corporate borrowing, currencies, and stock valuations globally. Comparing short-term T-Bills with 10-year and 30-year maturities reveals market growth and inflation expectations.',
    distinctionNote:
      'US Treasury Par Yield Curve rates are retrieved directly from the U.S. Department of the Treasury daily CSV feed. For Pakistan sovereign Market Treasury Bills (MTBs) and Pakistan Investment Bonds (PIBs), refer to official State Bank of Pakistan (SBP) auction pages linked below.',
    factors: [
      'Central bank policy interest rate guidance and quantitative tightening/easing',
      'Monthly consumer price index (CPI) inflation and labor market releases',
      'Government fiscal deficit issuance schedules and auction demand',
      'Flight-to-safety global capital flows during market stress',
    ],
    newsMatchTerms: ['bond', 'treasury', 'yield', 'interest rate', 'fed', 'central bank', 'inflation', 'sbp', 'imf'],
    relatedSlugs: ['stocks', 'forex', 'gold'],
  },
  {
    slug: 'indices',
    name: 'Global Market Indices',
    shortTitle: 'S&P 500, Dow, FTSE, DAX & Nikkei',
    tagline: 'Flagship global stock market indices across North America, Europe, and Asia-Pacific with exchange trading hours.',
    poster: '/src/assets/images/poster_global_indices_1795785219412.jpg',
    posterAlt: 'International financial district glass skyscrapers illuminated at midnight',
    regions: ['Global Markets', 'United States', 'United Kingdom', 'Pakistan', 'United Arab Emirates', 'Saudi Arabia', 'India'],
    keywords: ['indices', 'index', 's&p 500', 'dow jones', 'ftse 100', 'dax', 'nikkei', 'hang seng', 'shanghai', 'kse100'],
    primarySymbol: '^GSPC',
    chartSymbols: [
      { symbol: '^GSPC', label: 'S&P 500 (^GSPC)' },
      { symbol: '^DJI', label: 'Dow Jones (^DJI)' },
      { symbol: '^FTSE', label: 'FTSE 100 (^FTSE)' },
      { symbol: '^GDAXI', label: 'DAX (^GDAXI)' },
      { symbol: '^N225', label: 'Nikkei 225 (^N225)' },
      { symbol: '^HSI', label: 'Hang Seng (^HSI)' },
    ],
    overview:
      'Major national indices synthesize the market-capitalization performance of leading listed corporations across New York, London, Frankfurt, Tokyo, Hong Kong, Shanghai, and Karachi.',
    distinctionNote:
      'Index values reflect exchange session feeds with local timezone metadata (`America/New_York`, `Europe/London`, `Europe/Berlin`, `Asia/Tokyo`, `Asia/Karachi`).',
    factors: [
      'Technology, banking, and energy sector earnings weighting in each benchmark',
      'Cross-border currency movements (USD, EUR, GBP, JPY)',
      'Trade tariffs, supply-chain shifts, and central bank liquidity',
      'Regional economic growth indicators and investor sentiment',
    ],
    newsMatchTerms: ['index', 's&p', 'dow', 'ftse', 'dax', 'nikkei', 'hang seng', 'markets', 'economy'],
    relatedSlugs: ['stocks', 'bonds', 'forex'],
  },
];

export function getMarketCategoryBySlug(slug?: string): MarketCategorySpec | undefined {
  if (!slug) return undefined;
  return MARKET_CATEGORIES.find((m) => m.slug === slug);
}
