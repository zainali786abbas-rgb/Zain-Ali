import { useMemo, useState } from 'react';
import { formatNumber } from '../../utils/formatters';

export function AgeCalculator() {
  const [dob, setDob] = useState('1998-05-15');

  const calc = useMemo(() => {
    if (!dob) return null;
    const birth = new Date(`${dob}T00:00:00`);
    const today = new Date();
    if (Number.isNaN(birth.getTime()) || birth > today) return { error: 'Please select a past birth date.' };

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const prevMonthDays = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalDays = Math.floor((today.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
    const nextBday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
      nextBday.setFullYear(today.getFullYear() + 1);
    }
    const daysUntilNext = Math.ceil((nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    return { years, months, days, totalDays, daysUntilNext };
  }, [dob]);

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#3B82F6]">Age Calculator</h3>
      <div>
        <label htmlFor="dob-input" className="block text-xs font-medium text-[#FFFFFF] mb-1">
          Date of Birth
        </label>
        <input
          id="dob-input"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          className="px-3.5 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
        />
      </div>
      {calc && 'error' in calc ? (
        <p className="text-sm text-[#EF4444]">{calc.error}</p>
      ) : calc ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Exact Age</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#22C55E]">
              {calc.years}y {calc.months}m {calc.days}d
            </div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Total Days Lived</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF]">
              {calc.totalDays.toLocaleString('en-US')}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Next Birthday</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF]">
              {calc.daysUntilNext} days
            </div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Approx. Months</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF]">
              {calc.years * 12 + calc.months}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function DateDifferenceCalculator() {
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');

  const diff = useMemo(() => {
    const a = new Date(`${startDate}T00:00:00`);
    const b = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const ms = Math.abs(b.getTime() - a.getTime());
    const days = Math.round(ms / (1000 * 60 * 60 * 24));
    const weeks = (days / 7).toFixed(1);

    const low = a < b ? new Date(a) : new Date(b);
    const high = a < b ? b : a;
    let weekdays = 0;
    const cur = new Date(low);
    while (cur < high) {
      const dow = cur.getDay();
      if (dow !== 0 && dow !== 6) weekdays++;
      cur.setDate(cur.getDate() + 1);
    }

    return { days, weeks, weekdays };
  }, [startDate, endDate]);

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#3B82F6]">Date Difference Calculator</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
      </div>
      {diff && (
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Calendar Days</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E]">{diff.days}</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Weeks</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF]">{diff.weeks}</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Weekdays (Mon–Fri)</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF]">{diff.weekdays}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PercentageAndDiscountCalculators() {
  const [pct, setPct] = useState('15');
  const [ofVal, setOfVal] = useState('2500');
  const [origPrice, setOrigPrice] = useState('5000');
  const [discPct, setDiscPct] = useState('20');
  const [taxPct, setTaxPct] = useState('0');

  const p = parseFloat(pct);
  const v = parseFloat(ofVal);
  const pctResult = Number.isFinite(p) && Number.isFinite(v) ? (p / 100) * v : null;

  const op = parseFloat(origPrice);
  const dp = parseFloat(discPct);
  const tp = parseFloat(taxPct) || 0;
  const validDisc = Number.isFinite(op) && op >= 0 && Number.isFinite(dp) && dp >= 0 && dp <= 100;
  const savings = validDisc ? (op * dp) / 100 : null;
  const afterDisc = validDisc && savings !== null ? op - savings : null;
  const finalWithTax = afterDisc !== null ? afterDisc * (1 + tp / 100) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#3B82F6]">Percentage Calculator</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#FFFFFF] mb-1">Percentage (%)</label>
            <input
              type="number"
              step="any"
              value={pct}
              onChange={(e) => setPct(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
            />
          </div>
          <div>
            <label className="block text-xs text-[#FFFFFF] mb-1">Of Total Value</label>
            <input
              type="number"
              step="any"
              value={ofVal}
              onChange={(e) => setOfVal(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
            />
          </div>
        </div>
        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
          <div className="text-xs text-[#FFFFFF]">{pct || 0}% of {ofVal || 0}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
            {pctResult !== null ? formatNumber(pctResult, 2) : '—'}
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#3B82F6]">Discount Calculator</h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-[#FFFFFF] mb-1">Original Price</label>
            <input
              type="number"
              min="0"
              step="any"
              value={origPrice}
              onChange={(e) => setOrigPrice(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
            />
          </div>
          <div>
            <label className="block text-xs text-[#FFFFFF] mb-1">Discount (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={discPct}
              onChange={(e) => setDiscPct(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
            />
          </div>
          <div>
            <label className="block text-xs text-[#FFFFFF] mb-1">Sales Tax (%)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={taxPct}
              onChange={(e) => setTaxPct(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">You Save</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E]">
              {savings !== null ? formatNumber(savings, 2) : '—'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">Final Price</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF]">
              {finalWithTax !== null ? formatNumber(finalWithTax, 2) : '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WordAndCharCounter() {
  const [text, setText] = useState('');

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charsWithSpaces = text.length;
  const charsNoSpaces = text.replace(/\s/g, '').length;
  const sentences = text.trim() ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
  const paragraphs = text.trim() ? text.split(/\n+/).filter((p) => p.trim().length > 0).length : 0;
  const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#3B82F6]">Word &amp; Character Counter</h3>
          <p className="text-xs text-[#FFFFFF]">
            Count words, characters (with/without spaces), sentences, paragraphs, and reading time.
          </p>
        </div>
        {text && (
          <button
            type="button"
            onClick={() => setText('')}
            className="text-xs font-semibold text-[#EF4444] hover:underline"
          >
            Clear Text
          </button>
        )}
      </div>
      <textarea
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your paragraph, essay, or post here..."
        className="w-full p-3.5 text-sm text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', val: words },
          { label: 'Chars (All)', val: charsWithSpaces },
          { label: 'Chars (No Space)', val: charsNoSpaces },
          { label: 'Sentences', val: sentences },
          { label: 'Paragraphs', val: paragraphs },
          { label: 'Read Time', val: `${readingMinutes} min` },
        ].map((stat) => (
          <div key={stat.label} className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-[#FFFFFF]">{stat.label}</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E] mt-0.5">
              {stat.val}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BmiCalculator() {
  const [weightKg, setWeightKg] = useState('70');
  const [heightCm, setHeightCm] = useState('175');

  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm);
  const valid = Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0;
  const bmi = valid ? w / Math.pow(h / 100, 2) : null;

  const getCategory = (val: number) => {
    if (val < 18.5) return { label: 'Underweight', tone: 'text-[#3B82F6]' };
    if (val < 25) return { label: 'Healthy Weight Range', tone: 'text-[#22C55E]' };
    if (val < 30) return { label: 'Overweight', tone: 'text-[#EF4444]' };
    return { label: 'Obesity Range', tone: 'text-[#EF4444]' };
  };

  const status = bmi !== null ? getCategory(bmi) : null;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#3B82F6]">BMI Calculator</h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Weight (kg)</label>
          <input
            type="number"
            min="1"
            step="any"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Height (cm)</label>
          <input
            type="number"
            min="1"
            step="any"
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
      </div>
      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between">
        <div>
          <div className="text-xs text-[#FFFFFF]">Body Mass Index</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF]">
            {bmi !== null ? formatNumber(bmi, 1) : '—'}
          </div>
        </div>
        {status && <div className={`text-sm font-bold ${status.tone}`}>{status.label}</div>}
      </div>
    </div>
  );
}

export function FinancialCalculatorsSuite() {
  const [principal, setPrincipal] = useState('100000');
  const [annualRate, setAnnualRate] = useState('12');
  const [years, setYears] = useState('3');
  const [compoundFreq, setCompoundFreq] = useState('12');

  const P = parseFloat(principal);
  const r = parseFloat(annualRate) / 100;
  const t = parseFloat(years);
  const n = parseInt(compoundFreq, 10) || 1;
  const valid = Number.isFinite(P) && P > 0 && Number.isFinite(r) && r >= 0 && Number.isFinite(t) && t > 0;

  const monthlyRate = r / 12;
  const months = Math.round(t * 12);
  const emi = !valid
    ? null
    : monthlyRate === 0
      ? P / months
      : (P * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const totalLoanPaid = emi !== null ? emi * months : null;
  const totalLoanInterest = totalLoanPaid !== null ? totalLoanPaid - P : null;

  const simpleInterest = valid ? P * r * t : null;
  const simpleTotal = simpleInterest !== null ? P + simpleInterest : null;

  const compoundTotal = valid ? P * Math.pow(1 + r / n, n * t) : null;
  const compoundInterest = compoundTotal !== null ? compoundTotal - P : null;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#3B82F6]">
          Loan / EMI, Simple Interest &amp; Compound Interest Calculators
        </h3>
        <p className="text-xs text-[#FFFFFF] mt-0.5">
          Adjust principal, annual interest rate, duration, and compounding schedule below.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Principal Amount</label>
          <input
            type="number"
            min="1"
            step="any"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Annual Rate (%)</label>
          <input
            type="number"
            min="0"
            step="any"
            value={annualRate}
            onChange={(e) => setAnnualRate(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Duration (Years)</label>
          <input
            type="number"
            min="0.5"
            step="0.5"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700"
          />
        </div>
        <div>
          <label className="block text-xs text-[#FFFFFF] mb-1">Compounding</label>
          <select
            value={compoundFreq}
            onChange={(e) => setCompoundFreq(e.target.value)}
            className="w-full px-3 py-2 text-sm text-[#FFFFFF] rounded-lg border border-zinc-700 bg-zinc-950"
          >
            <option value="1">Annually (1/yr)</option>
            <option value="2">Semi-Annually (2/yr)</option>
            <option value="4">Quarterly (4/yr)</option>
            <option value="12">Monthly (12/yr)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
          <div className="text-xs font-bold text-[#3B82F6]">Loan / EMI Schedule</div>
          <div className="text-sm text-[#FFFFFF]">Monthly Payment:</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
            {emi !== null ? formatNumber(emi, 2) : '—'}
          </div>
          <div className="text-xs text-[#FFFFFF] font-mono tabular-nums">
            Total Interest: {totalLoanInterest !== null ? formatNumber(totalLoanInterest, 2) : '—'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
          <div className="text-xs font-bold text-[#3B82F6]">Simple Interest</div>
          <div className="text-sm text-[#FFFFFF]">Total Maturity Value:</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
            {simpleTotal !== null ? formatNumber(simpleTotal, 2) : '—'}
          </div>
          <div className="text-xs text-[#FFFFFF] font-mono tabular-nums">
            Interest Earned: {simpleInterest !== null ? formatNumber(simpleInterest, 2) : '—'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
          <div className="text-xs font-bold text-[#3B82F6]">Compound Interest</div>
          <div className="text-sm text-[#FFFFFF]">Total Maturity Value:</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
            {compoundTotal !== null ? formatNumber(compoundTotal, 2) : '—'}
          </div>
          <div className="text-xs text-[#FFFFFF] font-mono tabular-nums">
            Compound Gain: {compoundInterest !== null ? formatNumber(compoundInterest, 2) : '—'}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TimeCalculator() {
  const [hoursA, setHoursA] = useState('2');
  const [minsA, setMinsA] = useState('45');
  const [hoursB, setHoursB] = useState('1');
  const [minsB, setMinsB] = useState('35');
  const [op, setOp] = useState<'add' | 'sub'>('add');

  const totalA = (parseInt(hoursA, 10) || 0) * 60 + (parseInt(minsA, 10) || 0);
  const totalB = (parseInt(hoursB, 10) || 0) * 60 + (parseInt(minsB, 10) || 0);
  const resultMins = op === 'add' ? totalA + totalB : Math.max(0, totalA - totalB);
  const outH = Math.floor(resultMins / 60);
  const outM = resultMins % 60;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#3B82F6]">Time Duration Calculator</h3>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end text-xs">
        <div>
          <label className="block text-[#FFFFFF] mb-1">Hours 1</label>
          <input type="number" min="0" value={hoursA} onChange={(e) => setHoursA(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
        </div>
        <div>
          <label className="block text-[#FFFFFF] mb-1">Mins 1</label>
          <input type="number" min="0" max="59" value={minsA} onChange={(e) => setMinsA(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
        </div>
        <div>
          <label className="block text-[#FFFFFF] mb-1">Operation</label>
          <select value={op} onChange={(e) => setOp(e.target.value as 'add' | 'sub')} className="w-full px-3 py-2 text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700">
            <option value="add">+ Add</option>
            <option value="sub">− Subtract</option>
          </select>
        </div>
        <div>
          <label className="block text-[#FFFFFF] mb-1">Hours 2</label>
          <input type="number" min="0" value={hoursB} onChange={(e) => setHoursB(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
        </div>
        <div>
          <label className="block text-[#FFFFFF] mb-1">Mins 2</label>
          <input type="number" min="0" max="59" value={minsB} onChange={(e) => setMinsB(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
        </div>
      </div>
      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between">
        <span className="text-xs text-[#FFFFFF]">Result Duration</span>
        <span className="text-xl font-bold font-mono tabular-nums text-[#22C55E]">
          {outH}h {outM}m ({resultMins} mins)
        </span>
      </div>
    </div>
  );
}

export function ProfitLossAndTaxCalculators() {
  const [costPrice, setCostPrice] = useState('1200');
  const [sellPrice, setSellPrice] = useState('1650');

  const [grossIncome, setGrossIncome] = useState('150000');
  const [taxRatePct, setTaxRatePct] = useState('15');

  const cp = parseFloat(costPrice) || 0;
  const sp = parseFloat(sellPrice) || 0;
  const net = sp - cp;
  const marginPct = sp > 0 ? (net / sp) * 100 : 0;
  const markupPct = cp > 0 ? (net / cp) * 100 : 0;

  const inc = parseFloat(grossIncome) || 0;
  const tr = parseFloat(taxRatePct) || 0;
  const taxAmt = (inc * tr) / 100;
  const netAfterTax = inc - taxAmt;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#3B82F6]">Profit &amp; Loss Calculator</h3>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-[#FFFFFF] mb-1">Cost Price</label>
            <input type="number" min="0" step="any" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
          <div>
            <label className="block text-[#FFFFFF] mb-1">Selling Price</label>
            <input type="number" min="0" step="any" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">{net >= 0 ? 'Net Profit' : 'Net Loss'}</div>
            <div className={`text-lg font-bold font-mono tabular-nums ${net >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
              {formatNumber(net, 2)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">Profit Margin</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF]">{marginPct.toFixed(1)}%</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">Markup %</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#FFFFFF]">{markupPct.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#3B82F6]">Income / Sales Tax Calculator</h3>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-[#FFFFFF] mb-1">Gross Amount / Income</label>
            <input type="number" min="0" step="any" value={grossIncome} onChange={(e) => setGrossIncome(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
          <div>
            <label className="block text-[#FFFFFF] mb-1">Effective Tax Rate (%)</label>
            <input type="number" min="0" max="100" step="0.1" value={taxRatePct} onChange={(e) => setTaxRatePct(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">Estimated Tax Payable</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#EF4444]">{formatNumber(taxAmt, 2)}</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">Net Take-Home Amount</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E]">{formatNumber(netAfterTax, 2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UtilityCostCalculators() {
  const [watts, setWatts] = useState('1500');
  const [hoursDay, setHoursDay] = useState('6');
  const [tariffUnit, setTariffUnit] = useState('45');

  const [distanceKm, setDistanceKm] = useState('120');
  const [mileageKmPerL, setMileageKmPerL] = useState('14');
  const [fuelPriceL, setFuelPriceL] = useState('255');

  const kwhPerDay = ((parseFloat(watts) || 0) * (parseFloat(hoursDay) || 0)) / 1000;
  const monthlyKwh = kwhPerDay * 30;
  const monthlyBill = monthlyKwh * (parseFloat(tariffUnit) || 0);

  const km = parseFloat(distanceKm) || 0;
  const mil = parseFloat(mileageKmPerL) || 1;
  const fp = parseFloat(fuelPriceL) || 0;
  const litersNeeded = mil > 0 ? km / mil : 0;
  const tripCost = litersNeeded * fp;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div id="electricity-cost" className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#3B82F6]">Electricity Cost Calculator</h3>
        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div>
            <label className="block text-[#FFFFFF] mb-1">Appliance Watts</label>
            <input type="number" min="1" value={watts} onChange={(e) => setWatts(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
          <div>
            <label className="block text-[#FFFFFF] mb-1">Hours / Day</label>
            <input type="number" min="0" max="24" step="0.5" value={hoursDay} onChange={(e) => setHoursDay(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
          <div>
            <label className="block text-[#FFFFFF] mb-1">Rate / kWh</label>
            <input type="number" min="0" step="any" value={tariffUnit} onChange={(e) => setTariffUnit(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">30-Day Units (kWh)</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF]">{formatNumber(monthlyKwh, 1)} kWh</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">Estimated Monthly Cost</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E]">{formatNumber(monthlyBill, 0)}</div>
          </div>
        </div>
      </div>

      <div id="fuel-cost" className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#3B82F6]">Fuel Trip Cost Calculator</h3>
        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div>
            <label className="block text-[#FFFFFF] mb-1">Distance (km)</label>
            <input type="number" min="0" step="any" value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
          <div>
            <label className="block text-[#FFFFFF] mb-1">Mileage (km/L)</label>
            <input type="number" min="1" step="any" value={mileageKmPerL} onChange={(e) => setMileageKmPerL(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
          <div>
            <label className="block text-[#FFFFFF] mb-1">Fuel Price / L</label>
            <input type="number" min="0" step="any" value={fuelPriceL} onChange={(e) => setFuelPriceL(e.target.value)} className="w-full px-3 py-2 font-mono text-[#FFFFFF] bg-zinc-950 rounded-lg border border-zinc-700" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">Fuel Required</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#FFFFFF]">{formatNumber(litersNeeded, 2)} L</div>
          </div>
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
            <div className="text-[#FFFFFF]">Total Trip Fuel Cost</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#22C55E]">{formatNumber(tripCost, 0)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
