import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { CurrencyConverterWidget } from '../components/CurrencyConverterWidget';
import { EASE_OUT_EXPO } from '../components/MotionPrimitives';
import { SeoHead } from '../components/SeoHead';
import { trackPlatformEvent } from '../context/SiteConfigContext';
import { StandardCalculator } from '../components/tools/CalculatorSuite';
import {
  GeneralUnitConverter,
  LengthConverter,
  TemperatureConverter,
  TimeZoneConverter,
  WeightConverter,
  WorldClockWidget,
} from '../components/tools/ConverterSuite';
import {
  AgeCalculator,
  BmiCalculator,
  DateDifferenceCalculator,
  FinancialCalculatorsSuite,
  PercentageAndDiscountCalculators,
  ProfitLossAndTaxCalculators,
  TimeCalculator,
  UtilityCostCalculators,
  WordAndCharCounter,
} from '../components/tools/DateFinanceTextSuite';
import { TOOLS_INDEX } from '../utils/searchEngine';

type ToolTab = 'all' | 'calculators' | 'converters' | 'time-text' | 'finance-health';

export function ToolsPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<ToolTab>('all');

  useEffect(() => {
    const t = searchParams.get('tool');
    if (!t) return;
    trackPlatformEvent({ path: '/tools', toolId: t });
    if (['standard-calc', 'scientific-calc', 'percentage-calc', 'discount-calc', 'profit-loss'].includes(t)) {
      setTab('calculators');
    } else if (['currency-conv', 'temp-conv', 'length-conv', 'weight-conv', 'unit-conv'].includes(t)) {
      setTab('converters');
    } else if (['timezone-conv', 'world-clock', 'word-counter', 'char-counter', 'age-calc', 'date-diff', 'time-calc'].includes(t)) {
      setTab('time-text');
    } else if (['bmi-calc', 'loan-calc', 'simple-interest', 'compound-interest', 'tax-calc', 'electricity-cost', 'fuel-cost'].includes(t)) {
      setTab('finance-health');
    }
  }, [searchParams]);

  return (
    <>
      <SeoHead
        title="Daily Life Tools – 24 Calculators, Converters & World Clock | Daily Life Helper"
        description="Free browser-side daily utilities: Standard & Scientific Calculators, Profit & Loss, Tax, Electricity & Fuel Cost, Time Calculator, Currency, Length, Weight & Temperature Converters, World Clock, BMI, Loan EMI & Word Counter."
        path="/tools"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Daily Life Helper Tools Suite',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="text-xs font-bold text-[#3B82F6] mb-1">Universal Calculator &amp; Tool Center</div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
            {TOOLS_INDEX.length} Everyday Calculators, Converters &amp; Browser Utilities
          </h1>
          <p className="text-sm text-[#FFFFFF] mt-1.5 max-w-2xl">
            Instant, accurate calculations running directly in your browser—plus live global currency exchange rates.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-zinc-900 border border-zinc-800 rounded-lg w-fit">
          {[
            { id: 'all', label: `All Tools (${TOOLS_INDEX.length})` },
            { id: 'calculators', label: 'Calculators & Margin' },
            { id: 'converters', label: 'Currency & Units' },
            { id: 'time-text', label: 'Dates, Time & Text' },
            { id: 'finance-health', label: 'Finance, Bills & BMI' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id as ToolTab);
                  trackPlatformEvent({ path: '/tools', toolId: `suite:${item.id}` });
                }}
                className="relative px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 text-[#FFFFFF]"
              >
                {active && (
                  <motion.span
                    layoutId="tools-active-tab"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-[#15803D]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {(tab === 'all' || tab === 'calculators') && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="space-y-6"
          >
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              Calculators, Percentage &amp; Discounts
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StandardCalculator scientific={false} />
              <StandardCalculator scientific />
            </div>
            <PercentageAndDiscountCalculators />
          </motion.section>
        )}

        {(tab === 'all' || tab === 'converters') && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="space-y-6"
          >
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              Currency &amp; Unit Converters
            </h2>
            <CurrencyConverterWidget showHistoryChart={false} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TemperatureConverter />
              <LengthConverter />
              <WeightConverter />
              <GeneralUnitConverter />
            </div>
          </motion.section>
        )}

        {(tab === 'all' || tab === 'time-text') && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="space-y-6"
          >
            <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
              Dates, Time Duration, World Clock &amp; Text Counters
            </h2>
            <WorldClockWidget />
            <TimeZoneConverter />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AgeCalculator />
              <DateDifferenceCalculator />
            </div>
            <TimeCalculator />
            <WordAndCharCounter />
          </motion.section>
        )}

        {(tab === 'all' || tab === 'finance-health') && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="space-y-6"
          >
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              Finance, Profit, Tax, Utility Bills &amp; Health
            </h2>
            <FinancialCalculatorsSuite />
            <ProfitLossAndTaxCalculators />
            <UtilityCostCalculators />
            <BmiCalculator />
          </motion.section>
        )}
      </div>
    </>
  );
}
