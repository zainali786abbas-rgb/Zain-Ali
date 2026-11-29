import { useState } from 'react';
import { Delete, RotateCcw } from 'lucide-react';

function safeEvaluateMath(expr: string): number {
  const clean = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, String(Math.PI))
    .replace(/\bpi\b/gi, String(Math.PI))
    .replace(/\be\b/gi, String(Math.E))
    .replace(/\s+/g, '');

  if (!clean) throw new Error('Empty expression');
  let pos = 0;

  function peek(): string {
    return clean[pos] ?? '';
  }

  function consume(expected?: string): string {
    const ch = clean[pos] ?? '';
    if (expected && ch !== expected) throw new Error(`Expected ${expected}`);
    pos++;
    return ch;
  }

  function parseExpression(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const rhs = parsePower();
      if (op === '/') {
        if (rhs === 0) throw new Error('Division by zero');
        val /= rhs;
      } else {
        val *= rhs;
      }
    }
    return val;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (peek() === '(') {
      consume('(');
      const val = parseExpression();
      consume(')');
      return val;
    }

    const fnMatch = /^(sin|cos|tan|log|ln|sqrt|abs)\(/.exec(clean.slice(pos));
    if (fnMatch) {
      const fn = fnMatch[1];
      pos += fn.length;
      consume('(');
      const arg = parseExpression();
      consume(')');
      switch (fn) {
        case 'sin':
          return Math.sin((arg * Math.PI) / 180);
        case 'cos':
          return Math.cos((arg * Math.PI) / 180);
        case 'tan':
          return Math.tan((arg * Math.PI) / 180);
        case 'log':
          if (arg <= 0) throw new Error('Logarithm requires positive value');
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) throw new Error('Natural log requires positive value');
          return Math.log(arg);
        case 'sqrt':
          if (arg < 0) throw new Error('Square root requires non-negative value');
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
      }
    }

    const numMatch = /^\d+(\.\d+)?/.exec(clean.slice(pos));
    if (!numMatch) throw new Error('Invalid syntax');
    pos += numMatch[0].length;
    return Number(numMatch[0]);
  }

  const result = parseExpression();
  if (pos < clean.length || !Number.isFinite(result)) {
    throw new Error('Invalid calculation');
  }
  return Number(result.toPrecision(12));
}

export function StandardCalculator({ scientific = false }: { scientific?: boolean }) {
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('0');
  const [error, setError] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);

  const append = (token: string) => {
    setError('');
    setExpression((prev) => prev + token);
  };

  const clearAll = () => {
    setExpression('');
    setResult('0');
    setError('');
  };

  const backspace = () => {
    setError('');
    setExpression((prev) => prev.slice(0, -1));
  };

  const evaluate = () => {
    if (!expression.trim()) return;
    try {
      const val = safeEvaluateMath(expression);
      const formatted = String(val);
      setResult(formatted);
      setHistory((prev) => [`${expression} = ${formatted}`, ...prev].slice(0, 6));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid expression');
    }
  };

  const stdButtons = [
    ['7', '8', '9', '÷'],
    ['4', '5', '6', '×'],
    ['1', '2', '3', '-'],
    ['0', '.', '(', ')'],
  ];

  const sciButtons = ['sin(', 'cos(', 'tan(', 'sqrt(', 'log(', 'ln(', '^', 'pi', 'e'];

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold text-[#3B82F6]">
          {scientific ? 'Scientific Calculator (Degrees)' : 'Standard Calculator'}
        </h3>
        <p className="text-xs text-[#FFFFFF] mt-0.5">
          {scientific
            ? 'Supports sin, cos, tan (deg), log10, ln, sqrt, powers (^), pi, e, and parentheses.'
            : 'Fast everyday arithmetic with instant calculation history.'}
        </p>
      </div>

      <div className="rounded-xl bg-black border border-zinc-800 text-[#FFFFFF] p-4 space-y-1.5">
        <input
          type="text"
          value={expression}
          onChange={(e) => setExpression(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') evaluate();
          }}
          placeholder="Type or tap numbers..."
          aria-label="Calculator expression"
          className="w-full bg-transparent text-right text-sm font-mono text-[#22C55E] placeholder:text-[#FFFFFF]/65 focus:outline-none"
        />
        <div className="text-right text-3xl font-bold font-mono tabular-nums truncate text-[#FFFFFF]">
          {error ? <span className="text-base text-[#EF4444]">{error}</span> : result}
        </div>
      </div>

      {scientific && (
        <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
          {sciButtons.map((btn) => (
            <button
              key={btn}
              type="button"
              onClick={() => append(btn)}
              className="py-2 text-xs font-mono font-semibold rounded-lg bg-zinc-950 hover:bg-zinc-800 hover:text-[#22C55E] text-[#FFFFFF] border border-zinc-800 transition-colors"
            >
              {btn}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={clearAll}
          className="col-span-2 py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[#FFFFFF] text-sm font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4 text-[#EF4444]" />
          <span>Clear</span>
        </button>
        <button
          type="button"
          onClick={backspace}
          className="py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[#FFFFFF] text-sm font-semibold inline-flex items-center justify-center"
          aria-label="Backspace"
        >
          <Delete className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => append('+')}
          className="py-3 rounded-lg bg-zinc-950 border border-[#3B82F6]/60 hover:bg-zinc-800 text-[#3B82F6] text-base font-mono font-bold"
        >
          +
        </button>

        {stdButtons.flat().map((btn) => (
          <button
            key={btn}
            type="button"
            onClick={() => append(btn)}
            className={`py-3 rounded-lg text-base font-mono font-semibold transition-colors ${
              ['÷', '×', '-'].includes(btn)
                ? 'bg-zinc-950 border border-[#3B82F6]/60 hover:bg-zinc-800 text-[#3B82F6]'
                : 'bg-zinc-950 hover:bg-zinc-800 text-[#FFFFFF] border border-zinc-800'
            }`}
          >
            {btn}
          </button>
        ))}

        <button
          type="button"
          onClick={evaluate}
          className="col-span-4 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] text-base font-bold transition-colors"
        >
          Calculate (=)
        </button>
      </div>

      {history.length > 0 && (
        <div className="pt-3 border-t border-zinc-800">
          <div className="text-xs font-bold text-[#3B82F6] mb-1.5">Recent Calculations</div>
          <ul className="space-y-1 text-xs font-mono tabular-nums text-[#FFFFFF]">
            {history.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
