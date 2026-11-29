import { useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, CheckCircle2, ExternalLink, HelpCircle, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT_EXPO, FadeInSection } from '../components/MotionPrimitives';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import type { KnowledgeCardItem, QuizQuestionItem } from '../types';

const KNOWLEDGE_CATEGORIES = [
  'All',
  'Science',
  'Technology',
  'Artificial Intelligence',
  'Space',
  'Geography',
  'History',
  'Nature',
  'Environment',
  'Animals',
  'Human Body',
  'Inventions',
  'General Knowledge',
  'World Facts',
];

const QUIZ_CATEGORIES = ['All', 'Science', 'Technology', 'Artificial Intelligence', 'Space', 'Geography', 'History', 'Animals', 'General Knowledge'];

export function KnowledgePage() {
  const { quizHistory, recordQuizResult, recordView } = usePersonalStore();
  const [selectedCat, setSelectedCat] = useState('All');
  const [kotd, setKotd] = useState<KnowledgeCardItem | null>(null);
  const [cards, setCards] = useState<KnowledgeCardItem[]>([]);
  const [onThisDay, setOnThisDay] = useState<KnowledgeCardItem[]>([]);
  const [sourceSummary, setSourceSummary] = useState('');

  const [quizCat, setQuizCat] = useState('All');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questions, setQuestions] = useState<QuizQuestionItem[]>([]);
  const [quizSource, setQuizSource] = useState('');
  const [quizLoading, setQuizLoading] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    recordView({ title: 'Daily Knowledge & Quiz Center', path: '/knowledge', category: 'Education' });
    fetch('/api/knowledge')
      .then((r) => r.json())
      .then((d) => {
        setKotd(d.knowledgeOfTheDay || null);
        setCards(Array.isArray(d.cards) ? d.cards : []);
        setOnThisDay(Array.isArray(d.onThisDay) ? d.onThisDay : []);
        setSourceSummary(d.sourceSummary || '');
      })
      .catch(() => {});
  }, [recordView]);

  const loadQuiz = async (cat = quizCat, diff = difficulty) => {
    setQuizLoading(true);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
    try {
      const res = await fetch(`/api/quiz?category=${encodeURIComponent(cat)}&difficulty=${encodeURIComponent(diff)}`);
      const d = await res.json();
      setQuestions(Array.isArray(d.questions) ? d.questions : []);
      setQuizSource(d.sourceName || 'Verified Quiz API');
    } catch {
      setQuestions([]);
    } finally {
      setQuizLoading(false);
    }
  };

  useEffect(() => {
    void loadQuiz(quizCat, difficulty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizCat, difficulty]);

  const filteredCards = useMemo(() => {
    const merged = [...cards, ...onThisDay];
    if (selectedCat === 'All') return cards;
    return merged.filter((c) => c.category === selectedCat);
  }, [cards, onThisDay, selectedCat]);

  const activeQuestion = questions[currentIdx];

  const handleChooseOption = (idx: number) => {
    if (selectedOpt !== null || !activeQuestion) return;
    setSelectedOpt(idx);
    if (idx === activeQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setFinished(true);
      recordQuizResult({ category: quizCat, difficulty, score, total: questions.length });
    }
  };

  return (
    <>
      <SeoHead
        title="Daily Knowledge Hub, History & Interactive Quiz Center | Daily Life Helper"
        description="Explore verified Science, AI, Space, Geography, History, Nature, Human Body, and World Facts cards, live Wikipedia On-This-Day events, and daily interactive quizzes."
        path="/knowledge"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div>
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">
            Daily Knowledge &amp; Quiz Center
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E] flex items-center gap-2.5">
            <BookOpen className="w-8 h-8 text-[#22C55E] shrink-0" aria-hidden="true" />
            <span>Global Science, History, Facts &amp; Daily Quiz</span>
          </h1>
          <p className="text-xs text-[#FFFFFF] mt-1.5">
            Sources: {sourceSummary || 'Wikipedia On-This-Day Live Feed + OpenTDB + Verified Compendium'}
          </p>
        </div>

        {/* Knowledge of the Day */}
        {kotd && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="rounded-2xl bg-zinc-900 border border-[#22C55E]/50 p-6 sm:p-8 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#22C55E]">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Knowledge of the Day · {kotd.category}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">
              {kotd.title}
            </h2>
            <p className="text-base text-[#FFFFFF] leading-relaxed">{kotd.fact}</p>
            <p className="text-sm text-[#FFFFFF] leading-relaxed">{kotd.explanation}</p>
            <div className="text-xs text-[#3B82F6] font-medium">Reference: {kotd.sourceName}</div>
          </motion.section>
        )}

        {/* Interactive Daily Quiz Center */}
        <section className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#22C55E] flex items-center gap-2">
                <HelpCircle className="w-6 h-6 text-[#22C55E]" aria-hidden="true" />
                <span>Interactive Daily Quiz</span>
              </h2>
              <p className="text-xs text-[#FFFFFF] mt-0.5">
                {quizSource} · Instant verified answer explanations
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={quizCat}
                onChange={(e) => setQuizCat(e.target.value)}
                aria-label="Quiz category"
                className="px-3 py-1.5 text-xs rounded-lg border border-zinc-700 bg-zinc-950 text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {QUIZ_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                aria-label="Quiz difficulty"
                className="px-3 py-1.5 text-xs rounded-lg border border-zinc-700 bg-zinc-950 text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <button
                type="button"
                onClick={() => void loadQuiz(quizCat, difficulty)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${quizLoading ? 'animate-spin' : ''}`} />
                <span>New Set</span>
              </button>
            </div>
          </div>

          {quizLoading ? (
            <div className="py-8 text-sm text-[#FFFFFF]">Loading verified quiz questions...</div>
          ) : finished ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
              className="py-6 text-center space-y-4"
            >
              <Award className="w-10 h-10 text-[#22C55E] mx-auto" aria-hidden="true" />
              <div className="text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
                Score: {score} / {questions.length}
              </div>
              <p className="text-xs text-[#FFFFFF]">
                Your result has been saved to your local Quiz History below.
              </p>
              <button
                type="button"
                onClick={() => void loadQuiz(quizCat, difficulty)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]"
              >
                Play Another Round
              </button>
            </motion.div>
          ) : activeQuestion ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeQuestion.id}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between text-xs text-[#FFFFFF] tabular-nums">
                  <span>
                    Question {currentIdx + 1} of {questions.length} · <span className="text-[#3B82F6] font-semibold">{activeQuestion.category}</span> ({activeQuestion.difficulty})
                  </span>
                  <span className="font-semibold text-[#22C55E]">Score: {score}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#3B82F6]">{activeQuestion.question}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeQuestion.options.map((opt, idx) => {
                    const chosen = selectedOpt !== null;
                    const isCorrect = idx === activeQuestion.correctIndex;
                    const isPicked = idx === selectedOpt;
                    let cls =
                      'bg-zinc-950 border-zinc-800 text-[#FFFFFF] hover:border-[#22C55E]';
                    if (chosen) {
                      if (isCorrect) cls = 'bg-zinc-950 border-[#22C55E] text-[#22C55E] font-semibold';
                      else if (isPicked) cls = 'bg-zinc-950 border-[#EF4444] text-[#EF4444] font-semibold';
                      else cls = 'bg-zinc-950 border-zinc-800 text-[#FFFFFF] opacity-60';
                    }
                    return (
                      <motion.button
                        key={opt}
                        type="button"
                        whileTap={chosen ? undefined : { scale: 0.985 }}
                        disabled={chosen}
                        onClick={() => handleChooseOption(idx)}
                        className={`p-3.5 text-left text-sm rounded-xl border transition-colors flex items-center justify-between gap-2 ${cls}`}
                      >
                        <span>{opt}</span>
                        {chosen && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />}
                        {chosen && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-[#EF4444] shrink-0" />}
                      </motion.button>
                    );
                  })}
                </div>
                {selectedOpt !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="text-xs text-[#FFFFFF]">
                      {activeQuestion.explanation}
                    </div>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] whitespace-nowrap shrink-0"
                    >
                      {currentIdx + 1 < questions.length ? 'Next Question' : 'Finish Quiz'}
                    </button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : null}

          {quizHistory.length > 0 && (
            <div className="pt-4 border-t border-zinc-800">
              <div className="text-xs font-semibold text-[#3B82F6] mb-2">Recent Quiz History</div>
              <div className="flex flex-wrap gap-2 text-xs text-[#FFFFFF]">
                {quizHistory.slice(0, 6).map((h) => (
                  <div
                    key={h.id}
                    className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 font-mono tabular-nums"
                  >
                    {h.category} ({h.difficulty}): {h.score}/{h.total}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 13 Knowledge Categories */}
        <section className="space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {KNOWLEDGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  selectedCat === cat
                    ? 'bg-[#15803D] text-[#FFFFFF] border-[#22C55E] font-semibold'
                    : 'bg-zinc-900 text-[#FFFFFF] border-zinc-800 hover:border-[#22C55E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCards.map((c) => (
              <article
                key={c.id}
                className="interactive-lift rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#3B82F6]">
                    {c.category} {c.yearLabel ? `· ${c.yearLabel}` : ''}
                  </div>
                  <h3 className="text-base font-semibold text-[#3B82F6] leading-snug">{c.title}</h3>
                  <p className="text-xs text-[#FFFFFF] leading-relaxed">{c.fact}</p>
                  <p className="text-xs text-[#FFFFFF] leading-relaxed">{c.explanation}</p>
                </div>
                <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-[11px] text-[#FFFFFF]">
                  <span>{c.sourceName}</span>
                  {c.sourceUrl && (
                    <a
                      href={c.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#22C55E] font-semibold inline-flex items-center gap-1 hover:underline"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Live Wikipedia On This Day */}
        {onThisDay.length > 0 && (
          <FadeInSection>
            <section className="space-y-4 pt-4 border-t border-zinc-800">
              <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">
                On This Day in World History (Wikipedia Live Feed)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {onThisDay.map((ev) => (
                  <article
                    key={ev.id}
                    className="interactive-lift rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] p-4 flex flex-col justify-between space-y-2"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-[#EF4444]">
                        Year {ev.yearLabel}
                      </div>
                      <h3 className="text-sm font-semibold text-[#3B82F6] mt-1 line-clamp-2">{ev.title}</h3>
                      <p className="text-xs text-[#FFFFFF] mt-1 line-clamp-3">{ev.fact}</p>
                    </div>
                    {ev.sourceUrl && (
                      <a
                        href={ev.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#22C55E] inline-flex items-center gap-1 hover:underline"
                      >
                        <span>Read Wikipedia Entry</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </FadeInSection>
        )}
      </div>
    </>
  );
}
