import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  PlannerExpense,
  PlannerGoal,
  PlannerNote,
  PlannerTask,
  SavedBookmarkItem,
} from '../types';

export interface QuizHistoryEntry {
  id: string;
  category: string;
  difficulty: string;
  score: number;
  total: number;
  completedAt: string;
}

export interface RecentViewEntry {
  title: string;
  path: string;
  category: string;
  viewedAt: string;
}

interface PersonalStoreState {
  bookmarks: SavedBookmarkItem[];
  favouriteMarkets: string[];
  favouriteCountries: string[];
  recentSearches: string[];
  recentlyViewed: RecentViewEntry[];
  tasks: PlannerTask[];
  goals: PlannerGoal[];
  expenses: PlannerExpense[];
  notes: PlannerNote[];
  quizHistory: QuizHistoryEntry[];
}

interface PersonalStoreContextValue extends PersonalStoreState {
  toggleBookmark: (item: Omit<SavedBookmarkItem, 'savedAt'>) => void;
  isBookmarked: (id: string) => boolean;
  toggleFavouriteMarket: (slug: string) => void;
  toggleFavouriteCountry: (cca2: string) => void;
  recordSearch: (query: string) => void;
  clearSearchHistory: () => void;
  recordView: (entry: Omit<RecentViewEntry, 'viewedAt'>) => void;
  addTask: (task: Omit<PlannerTask, 'id' | 'createdAt' | 'completed'>) => void;
  updateTask: (id: string, patch: Partial<PlannerTask>) => void;
  deleteTask: (id: string) => void;
  addGoal: (goal: Omit<PlannerGoal, 'id'>) => void;
  updateGoalProgress: (id: string, progressPct: number) => void;
  deleteGoal: (id: string) => void;
  addExpense: (expense: Omit<PlannerExpense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  addNote: (note: Omit<PlannerNote, 'id' | 'updatedAt'>) => void;
  deleteNote: (id: string) => void;
  toggleNotePin: (id: string) => void;
  recordQuizResult: (entry: Omit<QuizHistoryEntry, 'id' | 'completedAt'>) => void;
  exportAllData: () => string;
  clearAllPersonalData: () => void;
}

const STORAGE_KEY = 'dlh_personal_store_v1';

const DEFAULT_STATE: PersonalStoreState = {
  bookmarks: [],
  favouriteMarkets: ['gold', 'crude-oil', 'forex'],
  favouriteCountries: ['PK', 'GB', 'AE'],
  recentSearches: [],
  recentlyViewed: [],
  tasks: [],
  goals: [],
  expenses: [],
  notes: [],
  quizHistory: [],
};

const PersonalStoreContext = createContext<PersonalStoreContextValue | undefined>(undefined);

function loadStore(): PersonalStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersonalStoreState>;
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      favouriteMarkets: Array.isArray(parsed.favouriteMarkets) ? parsed.favouriteMarkets : DEFAULT_STATE.favouriteMarkets,
      favouriteCountries: Array.isArray(parsed.favouriteCountries) ? parsed.favouriteCountries : DEFAULT_STATE.favouriteCountries,
      recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches : [],
      recentlyViewed: Array.isArray(parsed.recentlyViewed) ? parsed.recentlyViewed : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function PersonalStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersonalStoreState>(loadStore);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const toggleBookmark = useCallback((item: Omit<SavedBookmarkItem, 'savedAt'>) => {
    setState((prev) => {
      const exists = prev.bookmarks.some((b) => b.id === item.id);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((b) => b.id !== item.id)
          : [{ ...item, savedAt: new Date().toISOString() }, ...prev.bookmarks].slice(0, 80),
      };
    });
  }, []);

  const isBookmarked = useCallback(
    (id: string) => state.bookmarks.some((b) => b.id === id),
    [state.bookmarks],
  );

  const toggleFavouriteMarket = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      favouriteMarkets: prev.favouriteMarkets.includes(slug)
        ? prev.favouriteMarkets.filter((s) => s !== slug)
        : [slug, ...prev.favouriteMarkets].slice(0, 20),
    }));
  }, []);

  const toggleFavouriteCountry = useCallback((cca2: string) => {
    const code = cca2.toUpperCase();
    setState((prev) => ({
      ...prev,
      favouriteCountries: prev.favouriteCountries.includes(code)
        ? prev.favouriteCountries.filter((c) => c !== code)
        : [code, ...prev.favouriteCountries].slice(0, 20),
    }));
  }, []);

  const recordSearch = useCallback((query: string) => {
    const clean = query.trim();
    if (clean.length < 2) return;
    setState((prev) => ({
      ...prev,
      recentSearches: [clean, ...prev.recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 12),
    }));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setState((prev) => ({ ...prev, recentSearches: [] }));
  }, []);

  const recordView = useCallback((entry: Omit<RecentViewEntry, 'viewedAt'>) => {
    setState((prev) => ({
      ...prev,
      recentlyViewed: [
        { ...entry, viewedAt: new Date().toISOString() },
        ...prev.recentlyViewed.filter((v) => v.path !== entry.path),
      ].slice(0, 15),
    }));
  }, []);

  const addTask = useCallback((task: Omit<PlannerTask, 'id' | 'createdAt' | 'completed'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        {
          ...task,
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          completed: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.tasks,
      ],
    }));
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<PlannerTask>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const addGoal = useCallback((goal: Omit<PlannerGoal, 'id'>) => {
    setState((prev) => ({
      ...prev,
      goals: [{ ...goal, id: `goal-${Date.now()}` }, ...prev.goals],
    }));
  }, []);

  const updateGoalProgress = useCallback((id: string, progressPct: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, progressPct: Math.min(100, Math.max(0, progressPct)) } : g)),
    }));
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
  }, []);

  const addExpense = useCallback((expense: Omit<PlannerExpense, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...expense, id: `exp-${Date.now()}` }, ...prev.expenses],
    }));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }));
  }, []);

  const addNote = useCallback((note: Omit<PlannerNote, 'id' | 'updatedAt'>) => {
    setState((prev) => ({
      ...prev,
      notes: [
        { ...note, id: `note-${Date.now()}`, updatedAt: new Date().toISOString() },
        ...prev.notes,
      ],
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  }, []);

  const toggleNotePin = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    }));
  }, []);

  const recordQuizResult = useCallback((entry: Omit<QuizHistoryEntry, 'id' | 'completedAt'>) => {
    setState((prev) => ({
      ...prev,
      quizHistory: [
        { ...entry, id: `quiz-${Date.now()}`, completedAt: new Date().toISOString() },
        ...prev.quizHistory,
      ].slice(0, 30),
    }));
  }, []);

  const exportAllData = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const clearAllPersonalData = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return (
    <PersonalStoreContext.Provider
      value={{
        ...state,
        toggleBookmark,
        isBookmarked,
        toggleFavouriteMarket,
        toggleFavouriteCountry,
        recordSearch,
        clearSearchHistory,
        recordView,
        addTask,
        updateTask,
        deleteTask,
        addGoal,
        updateGoalProgress,
        deleteGoal,
        addExpense,
        deleteExpense,
        addNote,
        deleteNote,
        toggleNotePin,
        recordQuizResult,
        exportAllData,
        clearAllPersonalData,
      }}
    >
      {children}
    </PersonalStoreContext.Provider>
  );
}

export function usePersonalStore(): PersonalStoreContextValue {
  const ctx = useContext(PersonalStoreContext);
  if (!ctx) throw new Error('usePersonalStore must be used inside PersonalStoreProvider');
  return ctx;
}
