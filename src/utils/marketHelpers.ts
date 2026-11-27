import type { MarketCategorySpec, MarketRegionFilter } from '../data/marketCategories';
import type { CurrencyResponse, MarketQuote, MarketsResponse } from '../types';
import { formatDataModeLabel, formatInteger, formatNumber } from './formatters';

export interface MarketCategorySummary {
  latestPriceText: string;
  currencyUnitText: string;
  changePercent: number | null;
  previousCloseText: string;
  statusLabel: string;
  sourceName: string;
  lastUpdated: string;
}

function mapQuoteMarketState(quote?: MarketQuote): string {
  if (!quote || quote.price === null) return 'Unavailable';
  if (quote.category === 'crypto') return 'Open (24/7 Live)';
  const raw = (quote.marketState || '').toUpperCase();
  if (raw === 'REGULAR' || raw === 'SESSION') return 'Open · Live/Session';
  if (raw === 'CLOSED' || raw === 'POST' || raw === 'POSTPOST' || raw === 'PRE') return 'Closed · Delayed';
  return formatDataModeLabel(quote.dataMode);
}

export function getCategoryCardSummary(
  cat: MarketCategorySpec,
  markets: MarketsResponse | null,
  currency: CurrencyResponse | null,
  region: MarketRegionFilter,
): MarketCategorySummary {
  const quotes = markets?.quotes ?? [];
  const bullion = markets?.pakistanBullion ?? null;
  const fuelPk = markets?.fuelPakistan ?? [];
  const bonds = markets?.bondsSummary;
  const produce = markets?.produceSnapshot;
  const findQuote = (sym: string) => quotes.find((q) => q.symbol === sym);

  const fallbackUpdated = markets?.lastUpdated || new Date().toISOString();

  switch (cat.slug) {
    case 'gold': {
      const q = findQuote('GC=F');
      if (region === 'Pakistan' && bullion) {
        return {
          latestPriceText: `PKR ${formatInteger(bullion.perTola24k)}`,
          currencyUnitText: `24K per Tola (22K: PKR ${formatInteger(bullion.perTola22k)})`,
          changePercent: q?.changePercent ?? null,
          previousCloseText: q?.previousClose ? `$${formatNumber(q.previousClose, 2)}/oz prev.` : 'Spot-derived',
          statusLabel: 'Derived · Delayed Spot',
          sourceName: 'COMEX Gold + ExchangeRate-API',
          lastUpdated: bullion.lastUpdated,
        };
      }
      return {
        latestPriceText: q?.price !== null && q?.price !== undefined ? `$${formatNumber(q.price, 2)}` : 'Unavailable',
        currencyUnitText: bullion
          ? `USD / troy oz · 24K Tola PKR ${formatInteger(bullion.perTola24k)}`
          : 'USD per troy ounce',
        changePercent: q?.changePercent ?? null,
        previousCloseText: q?.previousClose ? `$${formatNumber(q.previousClose, 2)}` : 'N/A',
        statusLabel: mapQuoteMarketState(q),
        sourceName: q?.sourceName || 'COMEX Gold Futures',
        lastUpdated: q?.lastUpdated || fallbackUpdated,
      };
    }

    case 'silver': {
      const q = findQuote('SI=F');
      if (region === 'Pakistan' && bullion) {
        return {
          latestPriceText: `PKR ${formatInteger(bullion.silverPerKgPkr)}`,
          currencyUnitText: `per Kilogram (PKR ${formatInteger(bullion.silverPerGramPkr)}/g)`,
          changePercent: q?.changePercent ?? null,
          previousCloseText: q?.previousClose ? `$${formatNumber(q.previousClose, 2)}/oz prev.` : 'Spot-derived',
          statusLabel: 'Derived · Delayed Spot',
          sourceName: 'COMEX Silver + ExchangeRate-API',
          lastUpdated: bullion.lastUpdated,
        };
      }
      return {
        latestPriceText: q?.price !== null && q?.price !== undefined ? `$${formatNumber(q.price, 2)}` : 'Unavailable',
        currencyUnitText: bullion
          ? `USD / troy oz · PKR ${formatInteger(bullion.silverPerKgPkr)} / kg`
          : 'USD per troy ounce',
        changePercent: q?.changePercent ?? null,
        previousCloseText: q?.previousClose ? `$${formatNumber(q.previousClose, 2)}` : 'N/A',
        statusLabel: mapQuoteMarketState(q),
        sourceName: q?.sourceName || 'COMEX Silver Futures',
        lastUpdated: q?.lastUpdated || fallbackUpdated,
      };
    }

    case 'crude-oil': {
      const brent = findQuote('BZ=F');
      const wti = findQuote('CL=F');
      return {
        latestPriceText: brent?.price !== null && brent?.price !== undefined ? `$${formatNumber(brent.price, 2)}` : 'Unavailable',
        currencyUnitText: wti?.price ? `Brent / bbl · WTI $${formatNumber(wti.price, 2)}` : 'USD per barrel (Brent)',
        changePercent: brent?.changePercent ?? null,
        previousCloseText: brent?.previousClose ? `$${formatNumber(brent.previousClose, 2)}` : 'N/A',
        statusLabel: mapQuoteMarketState(brent),
        sourceName: brent?.sourceName || 'ICE Brent Crude',
        lastUpdated: brent?.lastUpdated || fallbackUpdated,
      };
    }

    case 'natural-gas': {
      const ng = findQuote('NG=F');
      return {
        latestPriceText: ng?.price !== null && ng?.price !== undefined ? `$${formatNumber(ng.price, 2)}` : 'Unavailable',
        currencyUnitText: 'USD per MMBtu (Henry Hub)',
        changePercent: ng?.changePercent ?? null,
        previousCloseText: ng?.previousClose ? `$${formatNumber(ng.previousClose, 2)}` : 'N/A',
        statusLabel: mapQuoteMarketState(ng),
        sourceName: ng?.sourceName || 'NYMEX Henry Hub',
        lastUpdated: ng?.lastUpdated || fallbackUpdated,
      };
    }

    case 'vegetables': {
      const tomato = produce?.vegetables.find((v) => v.id === 'tomato');
      const liveCount = produce?.vegetables.filter((v) => v.status === 'live').length ?? 0;
      if (tomato?.fqpPrice && tomato.perKgEstimate !== null) {
        return {
          latestPriceText: `PKR ${formatNumber(tomato.perKgEstimate, 1)}`,
          currencyUnitText: `Tomato / kg wholesale · ${liveCount} crops (${tomato.city})`,
          changePercent: null,
          previousCloseText: tomato.minPrice && tomato.maxPrice ? `Range Rs ${formatInteger(tomato.minPrice)}–${formatInteger(tomato.maxPrice)}/100kg` : 'Daily Auction',
          statusLabel: 'Live · Official Mandi',
          sourceName: 'AMIS Punjab (Govt. of Pakistan)',
          lastUpdated: produce?.lastUpdated || fallbackUpdated,
        };
      }
      return {
        latestPriceText: 'Select City',
        currencyUnitText: 'Official Mandi Auction Rates',
        changePercent: null,
        previousCloseText: 'Daily Wholesale Sheet',
        statusLabel: produce?.dataMode === 'live' ? 'Live' : 'Data temporarily unavailable',
        sourceName: 'AMIS Punjab Official Feed',
        lastUpdated: produce?.lastUpdated || fallbackUpdated,
      };
    }

    case 'fruits': {
      const apple = produce?.fruits.find((f) => f.id === 'apple' && f.status === 'live') ??
        produce?.fruits.find((f) => f.status === 'live');
      const liveCount = produce?.fruits.filter((f) => f.status === 'live').length ?? 0;
      if (apple?.fqpPrice) {
        return {
          latestPriceText: apple.perKgEstimate !== null ? `PKR ${formatNumber(apple.perKgEstimate, 1)}` : `PKR ${formatInteger(apple.fqpPrice)}`,
          currencyUnitText: `${apple.name} (${apple.perKgEstimate !== null ? 'per kg est.' : apple.unit}) · ${liveCount} items`,
          changePercent: null,
          previousCloseText: apple.minPrice && apple.maxPrice ? `Range Rs ${formatInteger(apple.minPrice)}–${formatInteger(apple.maxPrice)}` : 'Daily Auction',
          statusLabel: 'Live · Official Mandi',
          sourceName: 'AMIS Punjab (Govt. of Pakistan)',
          lastUpdated: produce?.lastUpdated || fallbackUpdated,
        };
      }
      return {
        latestPriceText: 'Seasonal View',
        currencyUnitText: 'Apple, Banana, Orange, Grapes, Mango',
        changePercent: null,
        previousCloseText: 'Daily Wholesale Sheet',
        statusLabel: produce?.dataMode === 'live' ? 'Live' : 'Data temporarily unavailable',
        sourceName: 'AMIS Punjab Official Feed',
        lastUpdated: produce?.lastUpdated || fallbackUpdated,
      };
    }

    case 'stocks': {
      const preferred =
        region === 'Pakistan'
          ? findQuote('KSE100.KA')
          : region === 'United Kingdom'
            ? findQuote('^FTSE')
            : findQuote('^IXIC') ?? findQuote('^GSPC');
      return {
        latestPriceText:
          preferred?.price !== null && preferred?.price !== undefined
            ? formatNumber(preferred.price, 2)
            : 'Unavailable',
        currencyUnitText: `${preferred?.name || 'NASDAQ Composite'} (${preferred?.currency || 'USD'})`,
        changePercent: preferred?.changePercent ?? null,
        previousCloseText: preferred?.previousClose ? formatNumber(preferred.previousClose, 2) : 'N/A',
        statusLabel: mapQuoteMarketState(preferred),
        sourceName: preferred?.sourceName || 'Exchange Feed',
        lastUpdated: preferred?.lastUpdated || fallbackUpdated,
      };
    }

    case 'forex': {
      const pkr = currency?.rates?.['PKR'];
      const gbp = currency?.rates?.['GBP'];
      const eur = currency?.rates?.['EUR'];
      const inr = currency?.rates?.['INR'];
      if (region === 'United Kingdom' && typeof gbp === 'number') {
        return {
          latestPriceText: `GBP ${formatNumber(gbp, 4)}`,
          currencyUnitText: '1 USD to GBP · Interbank Mid-Market',
          changePercent: null,
          previousCloseText: eur ? `1 USD = EUR ${formatNumber(eur, 4)}` : 'Daily FX Fix',
          statusLabel: currency?.dataMode === 'live' ? 'Open · Live FX' : 'Unavailable',
          sourceName: currency?.sourceName || 'ExchangeRate-API',
          lastUpdated: currency?.lastUpdated || fallbackUpdated,
        };
      }
      if (region === 'India' && typeof inr === 'number') {
        return {
          latestPriceText: `INR ${formatNumber(inr, 2)}`,
          currencyUnitText: '1 USD to INR · Interbank Mid-Market',
          changePercent: null,
          previousCloseText: pkr ? `USD/PKR ${formatNumber(pkr, 2)}` : 'Daily FX Fix',
          statusLabel: currency?.dataMode === 'live' ? 'Open · Live FX' : 'Unavailable',
          sourceName: currency?.sourceName || 'ExchangeRate-API',
          lastUpdated: currency?.lastUpdated || fallbackUpdated,
        };
      }
      return {
        latestPriceText: typeof pkr === 'number' ? `PKR ${formatNumber(pkr, 2)}` : 'Unavailable',
        currencyUnitText: eur ? `1 USD to PKR · EUR ${formatNumber(eur, 3)}` : '1 USD to PKR',
        changePercent: null,
        previousCloseText: gbp ? `GBP ${formatNumber(gbp, 4)}` : 'Interbank Reference',
        statusLabel: currency?.dataMode === 'live' ? 'Open · Live FX' : 'Unavailable',
        sourceName: currency?.sourceName || 'ExchangeRate-API Open Feed',
        lastUpdated: currency?.lastUpdated || fallbackUpdated,
      };
    }

    case 'crypto': {
      const btc = findQuote('BTC-USD');
      return {
        latestPriceText: btc?.price !== null && btc?.price !== undefined ? `$${formatNumber(btc.price, 2)}` : 'Unavailable',
        currencyUnitText: 'Bitcoin (BTC) · USD Spot 24/7',
        changePercent: btc?.changePercent ?? null,
        previousCloseText: btc?.previousClose ? `$${formatNumber(btc.previousClose, 2)}` : 'N/A',
        statusLabel: mapQuoteMarketState(btc),
        sourceName: btc?.sourceName || '24/7 Spot Feed',
        lastUpdated: btc?.lastUpdated || fallbackUpdated,
      };
    }

    case 'agriculture': {
      const wheat = findQuote('ZW=F');
      const rice = findQuote('ZR=F');
      return {
        latestPriceText: wheat?.price !== null && wheat?.price !== undefined ? `${formatNumber(wheat.price, 2)} USX` : 'Unavailable',
        currencyUnitText: rice?.price ? `Wheat (cents/bu) · Rice $${formatNumber(rice.price, 2)}/cwt` : 'US cents / bushel (Wheat)',
        changePercent: wheat?.changePercent ?? null,
        previousCloseText: wheat?.previousClose ? `${formatNumber(wheat.previousClose, 2)} USX` : 'N/A',
        statusLabel: mapQuoteMarketState(wheat),
        sourceName: 'CBOT Futures + AMIS Punjab',
        lastUpdated: wheat?.lastUpdated || fallbackUpdated,
      };
    }

    case 'fuel': {
      const pkPetrol = fuelPk.find((f) => f.id === 'pk-petrol');
      const pkDiesel = fuelPk.find((f) => f.id === 'pk-diesel');
      const rbob = findQuote('RB=F');
      if (pkPetrol?.price !== null && pkPetrol?.price !== undefined && (region === 'Pakistan' || region === 'Global Markets')) {
        return {
          latestPriceText: `PKR ${formatNumber(pkPetrol.price, 2)}`,
          currencyUnitText: pkDiesel?.price
            ? `Petrol / Ltr · Diesel PKR ${formatNumber(pkDiesel.price, 2)}/L`
            : 'Petrol per Litre (PSO)',
          changePercent: rbob?.changePercent ?? null,
          previousCloseText: `Effective: ${pkPetrol.effectiveDate}`,
          statusLabel: 'Live · Official PSO Rate',
          sourceName: pkPetrol.sourceName,
          lastUpdated: fallbackUpdated,
        };
      }
      return {
        latestPriceText: rbob?.price !== null && rbob?.price !== undefined ? `$${formatNumber(rbob.price, 2)}` : 'Unavailable',
        currencyUnitText: 'RBOB Gasoline USD / gallon',
        changePercent: rbob?.changePercent ?? null,
        previousCloseText: rbob?.previousClose ? `$${formatNumber(rbob.previousClose, 2)}` : 'N/A',
        statusLabel: mapQuoteMarketState(rbob),
        sourceName: rbob?.sourceName || 'NYMEX Fuel Futures',
        lastUpdated: rbob?.lastUpdated || fallbackUpdated,
      };
    }

    case 'industrial-metals': {
      const copper = findQuote('HG=F');
      const alum = findQuote('ALI=F');
      return {
        latestPriceText: copper?.price !== null && copper?.price !== undefined ? `$${formatNumber(copper.price, 2)}` : 'Unavailable',
        currencyUnitText: alum?.price ? `Copper / lb · Alum $${formatNumber(alum.price, 0)}/t` : 'USD per lb (COMEX Copper)',
        changePercent: copper?.changePercent ?? null,
        previousCloseText: copper?.previousClose ? `$${formatNumber(copper.previousClose, 2)}` : 'N/A',
        statusLabel: mapQuoteMarketState(copper),
        sourceName: copper?.sourceName || 'COMEX Metals',
        lastUpdated: copper?.lastUpdated || fallbackUpdated,
      };
    }

    case 'food-commodities': {
      const sugar = findQuote('SB=F');
      const coffee = findQuote('KC=F');
      return {
        latestPriceText: sugar?.price !== null && sugar?.price !== undefined ? `${formatNumber(sugar.price, 2)} USX` : 'Unavailable',
        currencyUnitText: coffee?.price ? `Sugar ¢/lb · Coffee ${formatNumber(coffee.price, 1)}¢/lb` : 'US cents / lb (Sugar No. 11)',
        changePercent: sugar?.changePercent ?? null,
        previousCloseText: sugar?.previousClose ? `${formatNumber(sugar.previousClose, 2)} USX` : 'N/A',
        statusLabel: mapQuoteMarketState(sugar),
        sourceName: 'ICE / CBOT Soft Commodities',
        lastUpdated: sugar?.lastUpdated || fallbackUpdated,
      };
    }

    case 'bonds': {
      const tenY = bonds?.usTreasuryCurve.find((b) => b.maturity === '10 Yr');
      const twoY = bonds?.usTreasuryCurve.find((b) => b.maturity === '2 Yr');
      const tnx = findQuote('^TNX');
      const val = tenY?.yieldPct ?? tnx?.price ?? null;
      return {
        latestPriceText: val !== null ? `${formatNumber(val, 2)}%` : 'Unavailable',
        currencyUnitText: twoY ? `US 10Y Treasury · 2Y ${formatNumber(twoY.yieldPct, 2)}%` : 'US 10-Year Par Yield',
        changePercent: tnx?.changePercent ?? null,
        previousCloseText: bonds?.yieldCurveDate ? `Curve: ${bonds.yieldCurveDate}` : 'N/A',
        statusLabel: bonds?.dataMode === 'live' ? 'Live · Official Treasury' : mapQuoteMarketState(tnx),
        sourceName: 'U.S. Department of the Treasury',
        lastUpdated: bonds?.lastUpdated || fallbackUpdated,
      };
    }

    case 'indices':
    default: {
      const sp = findQuote('^GSPC');
      const dow = findQuote('^DJI');
      return {
        latestPriceText: sp?.price !== null && sp?.price !== undefined ? formatNumber(sp.price, 2) : 'Unavailable',
        currencyUnitText: dow?.price ? `S&P 500 · Dow ${formatInteger(dow.price)}` : 'S&P 500 Index pts',
        changePercent: sp?.changePercent ?? null,
        previousCloseText: sp?.previousClose ? formatNumber(sp.previousClose, 2) : 'N/A',
        statusLabel: mapQuoteMarketState(sp),
        sourceName: sp?.sourceName || 'Global Index Feeds',
        lastUpdated: sp?.lastUpdated || fallbackUpdated,
      };
    }
  }
}
