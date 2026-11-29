import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Bot,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  Languages,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useCity } from '../context/CityContext';
import { usePersonalStore } from '../context/PersonalStoreContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import type { AiChatMessage, AiChatSource } from '../types';
import { formatTimestamp } from '../utils/formatters';

type LanguageOption = 'Auto' | 'English' | 'Urdu' | 'Roman Urdu';

const TASK_MODES = [
  { id: 'Ask Anything', label: 'Ask Anything', icon: Sparkles, placeholder: 'Ask about world news, markets, travel, science, or everyday topics...' },
  { id: 'Summarize Text', label: 'Summarize', icon: FileText, placeholder: 'Paste an article or paragraph to generate a concise bulleted summary...' },
  { id: 'Compare Countries', label: 'Compare Countries', icon: Globe, placeholder: 'Compare e.g. Pakistan vs UAE living costs, education, or economy...' },
  { id: 'Market Explainer', label: 'Market Explainer', icon: TrendingUp, placeholder: 'Ask why Gold, Oil, USD/PKR, PSX, or Bitcoin moved recently...' },
  { id: 'Translate', label: 'Translate (EN/UR)', icon: Languages, placeholder: 'Paste text to translate cleanly between English, Urdu, and Roman Urdu...' },
  { id: 'Short Report', label: 'Short Report', icon: Compass, placeholder: 'Request a structured brief on an industry, region, or policy topic...' },
];

const QUICK_PROMPTS = [
  'Summarize current gold, silver, and Brent crude movements in simple terms.',
  'Compare solar energy costs and electricity savings strategies for households in Pakistan.',
  'Explain what drives USD to PKR exchange rate fluctuations.',
  'Give me a concise briefing in Urdu on today’s weather and key global headlines.',
];

const MODE_CONFIG_KEY: Record<string, keyof ReturnType<typeof useSiteConfig>['aiConfig']['enabledModes']> = {
  'Ask Anything': 'askAnything',
  'Summarize Text': 'summarize',
  'Compare Countries': 'compareCountries',
  'Market Explainer': 'marketExplainer',
  Translate: 'translate',
  'Short Report': 'shortReport',
};

export function AiAssistantPage() {
  const { selectedCity } = useCity();
  const { recordView } = usePersonalStore();
  const { aiConfig } = useSiteConfig();
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<LanguageOption>(aiConfig.defaultLanguage || 'Auto');
  const [taskMode, setTaskMode] = useState<string>('Ask Anything');
  const [includeLiveContext, setIncludeLiveContext] = useState(aiConfig.includeLiveContextDefault);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const defaultsSyncedRef = useRef(false);

  const enabledTaskModes = TASK_MODES.filter((m) => {
    const key = MODE_CONFIG_KEY[m.id];
    return key ? aiConfig.enabledModes[key] !== false : true;
  });

  useEffect(() => {
    if (!defaultsSyncedRef.current && aiConfig) {
      setLanguage(aiConfig.defaultLanguage || 'Auto');
      setIncludeLiveContext(aiConfig.includeLiveContextDefault);
      defaultsSyncedRef.current = true;
    }
  }, [aiConfig]);

  useEffect(() => {
    if (enabledTaskModes.length > 0 && !enabledTaskModes.some((m) => m.id === taskMode)) {
      setTaskMode(enabledTaskModes[0].id);
    }
  }, [enabledTaskModes, taskMode]);

  useEffect(() => {
    recordView({ title: 'AI Daily Assistant', path: '/ai-assistant', category: 'Intelligence' });
  }, [recordView]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || loading || !aiConfig.enabled) return;

    setErrorMsg(null);
    const userMsg: AiChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!promptText) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          language,
          taskMode,
          includeLiveContext,
          city: selectedCity.name,
          country: selectedCity.country,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        answer?: string;
        sources?: AiChatSource[];
        usedLiveContext?: boolean;
        error?: string;
        timestamp?: string;
      };

      if (!res.ok || !json.ok || !json.answer) {
        setErrorMsg(
          json.error ||
            'AI Assistant could not generate a response. Confirm GEMINI_API_KEY is configured in environment secrets.',
        );
        return;
      }

      const aiMsg: AiChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        text: json.answer,
        sources: Array.isArray(json.sources) ? json.sources : [],
        usedLiveContext: Boolean(json.usedLiveContext),
        timestamp: json.timestamp || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setErrorMsg('Network error reaching AI Assistant server route.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const activeTask = TASK_MODES.find((t) => t.id === taskMode) ?? TASK_MODES[0];

  return (
    <>
      <SeoHead
        title="AI Daily Assistant – Multilingual Search & Analysis | Daily Life Helper"
        description="Ask anything in English, Urdu, or Roman Urdu. Summarize news, compare countries or products, explain market movements, translate text, and verify facts with live platform data and search grounding."
        path="/ai-assistant"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#3B82F6] mb-1">
              AI Daily Assistant · Search Grounded
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] flex items-center gap-2.5">
              <Bot className="w-8 h-8 text-[#22C55E] shrink-0" aria-hidden="true" />
              <span>AI Daily Research &amp; Briefing Assistant</span>
            </h1>
            <p className="text-sm text-[#FFFFFF] mt-1.5">
              Supports English, Urdu (اردو), and Roman Urdu · Grounded in live {selectedCity.name} context &amp; Google Search verification.
            </p>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setErrorMsg(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#EF4444]/50 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Conversation</span>
            </button>
          )}
        </div>

        {!aiConfig.enabled && (
          <div className="rounded-xl bg-zinc-900 border border-[#EF4444]/50 px-4 py-3 text-sm text-[#EF4444] font-medium">
            AI Daily Assistant is currently paused by the platform administrator. Please check back shortly.
          </div>
        )}

        {/* Controls Bar */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {enabledTaskModes.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!aiConfig.enabled}
                    onClick={() => setTaskMode(m.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                      taskMode === m.id
                        ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                        : 'bg-zinc-950 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-2 text-[#FFFFFF] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLiveContext}
                  onChange={(e) => setIncludeLiveContext(e.target.checked)}
                  className="accent-[#22C55E] rounded"
                />
                <span>Ground with Live Platform Data</span>
              </label>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageOption)}
                aria-label="Response language"
                className="px-2.5 py-1.5 rounded-lg border border-zinc-700 bg-zinc-950 text-[#FFFFFF] text-xs focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="Auto">Language: Auto-Detect</option>
                <option value="English">English</option>
                <option value="Urdu">Urdu (اردو)</option>
                <option value="Roman Urdu">Roman Urdu</option>
              </select>
            </div>
          </div>
        </div>

        {/* Chat Thread */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-col min-h-[420px]">
          <div className="flex-1 p-4 sm:p-6 space-y-5 max-h-[540px] overflow-y-auto">
            {messages.length === 0 ? (
              <div className="py-8 space-y-6">
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <div className="text-sm font-semibold text-[#3B82F6]">
                    Start a Conversation in English, Urdu, or Roman Urdu
                  </div>
                  <p className="text-xs text-[#FFFFFF]">
                    Responses never fabricate live market prices or breaking news—claims are anchored to live platform snapshots and search grounding citations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="text-left p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-[#22C55E] transition-colors text-xs text-[#FFFFFF] leading-relaxed"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-3xl rounded-2xl px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#15803D] text-[#FFFFFF] font-medium border border-[#22C55E]/40'
                        : 'bg-zinc-950 border border-zinc-800 text-[#FFFFFF]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#FFFFFF] tabular-nums">
                    <span className="font-semibold text-[#3B82F6]">{msg.role === 'user' ? 'You' : 'AI Daily Assistant'}</span>
                    <span>{formatTimestamp(msg.timestamp)}</span>
                    {msg.usedLiveContext && (
                      <span className="text-[#22C55E] font-medium">Live Context Grounded</span>
                    )}
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 max-w-3xl flex flex-wrap gap-2">
                      {msg.sources.map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-950 border border-zinc-800 hover:border-[#22C55E] text-[11px] text-[#22C55E]"
                        >
                          <span className="max-w-[200px] truncate">{src.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#22C55E]">
                <Sparkles className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Researching live data and drafting grounded response...</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-zinc-950 border border-[#EF4444]/60 p-4 text-xs text-[#EF4444] leading-relaxed">
                {errorMsg}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-zinc-800 flex flex-col sm:flex-row gap-2.5"
          >
            <textarea
              rows={2}
              value={input}
              disabled={!aiConfig.enabled}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder={aiConfig.enabled ? activeTask.placeholder : 'AI Assistant is currently paused by administrator.'}
              className="flex-1 px-3.5 py-2.5 text-sm text-[#FFFFFF] bg-zinc-950 rounded-xl border border-zinc-700 placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E] resize-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim() || !aiConfig.enabled}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Ask Assistant</span>
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
