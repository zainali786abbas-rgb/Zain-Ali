import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Download,
  Pin,
  Plus,
  Square,
  StickyNote,
  Target,
  Trash2,
  Wallet,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePersonalStore } from '../context/PersonalStoreContext';
import { formatNumber } from '../utils/formatters';

export function PlannerPage() {
  const {
    tasks,
    goals,
    expenses,
    notes,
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
    exportAllData,
    recordView,
  } = usePersonalStore();

  const todayStr = new Date().toISOString().slice(0, 10);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [taskCategory, setTaskCategory] = useState('Work');
  const [taskDue, setTaskDue] = useState(todayStr);
  const [taskTime, setTaskTime] = useState('09:00');
  const [taskReminder, setTaskReminder] = useState(true);

  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState(todayStr);

  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCurrency, setExpCurrency] = useState('PKR');
  const [expCategory, setExpCategory] = useState('Groceries');
  const [expDate, setExpDate] = useState(todayStr);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const [selectedDay, setSelectedDay] = useState(todayStr);

  useEffect(() => {
    recordView({ title: 'Personal Daily Planner', path: '/planner', category: 'Productivity' });
  }, [recordView]);

  const calendarDays = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const d = String(i + 1).padStart(2, '0');
      const month = String(m + 1).padStart(2, '0');
      return `${y}-${month}-${d}`;
    });
  }, []);

  const dayTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === selectedDay),
    [tasks, selectedDay],
  );

  const totalExpenseByCurrency = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of expenses) {
      map[e.currency] = (map[e.currency] || 0) + e.amount;
    }
    return map;
  }, [expenses]);

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask({
      title: taskTitle.trim(),
      priority: taskPriority,
      category: taskCategory,
      dueDate: taskDue,
      dueTime: taskTime,
      reminder: taskReminder,
    });
    setTaskTitle('');
  };

  const handleAddGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal({
      title: goalTitle.trim(),
      targetLabel: goalTarget.trim() || 'Milestone',
      progressPct: 0,
      deadline: goalDeadline,
    });
    setGoalTitle('');
    setGoalTarget('');
  };

  const handleAddExpense = (e: FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) return;
    addExpense({
      title: expTitle.trim(),
      amount: amt,
      currency: expCurrency,
      category: expCategory,
      date: expDate,
    });
    setExpTitle('');
    setExpAmount('');
  };

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    addNote({
      title: noteTitle.trim(),
      content: noteContent.trim(),
      pinned: false,
    });
    setNoteTitle('');
    setNoteContent('');
  };

  const handleExportBackup = () => {
    const blob = new Blob([exportAllData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-life-helper-backup-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <SeoHead
        title="Personal Daily Planner – Tasks, Goals, Calendar, Expenses & Notes | Daily Life Helper"
        description="Manage daily to-do tasks with reminders, personal goals, interactive monthly schedule calendar, daily expense tracker, and pinned notes locally in your browser."
        path="/planner"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              Personal Productivity Suite · Instant Guest Persistence
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Personal Daily Planner &amp; Organizer
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5">
              Saved privately in your browser&apos;s local storage—no account wall required. Export JSON backup anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>
        </div>

        {/* Tasks & Monthly Calendar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* To-Do Manager */}
          <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Daily Tasks &amp; Reminders ({tasks.filter((t) => !t.completed).length} pending)
            </h2>

            <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Add a daily task or reminder..."
                className="sm:col-span-5 px-3 py-2 text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as 'High' | 'Medium' | 'Low')}
                className="sm:col-span-2 px-2.5 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <input
                type="date"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                className="sm:col-span-3 px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
              <button
                type="submit"
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
              <div className="sm:col-span-12 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                <input
                  type="text"
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value)}
                  placeholder="Category"
                  className="w-28 px-2.5 py-1 rounded border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-white"
                />
                <input
                  type="time"
                  value={taskTime}
                  onChange={(e) => setTaskTime(e.target.value)}
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 font-mono text-slate-900 dark:text-white"
                />
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taskReminder}
                    onChange={(e) => setTaskReminder(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span>Schedule Reminder</span>
                </label>
              </div>
            </form>

            {tasks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                No tasks scheduled yet. Add your top priorities above.
              </p>
            ) : (
              <ul className="space-y-2 max-h-80 overflow-y-auto">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => updateTask(task.id, { completed: !task.completed })}
                      className="flex items-start gap-2.5 text-left min-w-0 flex-1"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium ${
                            task.completed
                              ? 'line-through text-slate-400 dark:text-zinc-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
                          {task.priority} · {task.category} · {task.dueDate} {task.dueTime || ''}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete task ${task.title}`}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Interactive Monthly Calendar & Day Schedule */}
          <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-500" aria-hidden="true" />
              <span>Monthly Calendar &amp; Schedule</span>
            </h2>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-mono">
              {calendarDays.map((day) => {
                const count = tasks.filter((t) => t.dueDate === day && !t.completed).length;
                const active = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      setSelectedDay(day);
                      setTaskDue(day);
                    }}
                    className={`py-2 rounded-lg border transition-colors ${
                      active
                        ? 'bg-emerald-400 text-zinc-950 border-emerald-400 font-bold'
                        : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-200 hover:border-emerald-500'
                    }`}
                  >
                    <div>{day.slice(-2)}</div>
                    {count > 0 && <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">{count}t</div>}
                  </button>
                );
              })}
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 text-xs space-y-2">
              <div className="font-semibold text-slate-900 dark:text-white">
                Schedule for {selectedDay} ({dayTasks.length} item{dayTasks.length === 1 ? '' : 's'})
              </div>
              {dayTasks.length === 0 ? (
                <p className="text-slate-500 dark:text-zinc-400">No tasks pinned on this date.</p>
              ) : (
                dayTasks.map((t) => (
                  <div key={t.id} className="text-slate-700 dark:text-zinc-300 font-mono">
                    {t.dueTime || '--:--'} · {t.title}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Goals, Expenses, Notes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Goals Tracker */}
          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" aria-hidden="true" />
              <span>Personal Goals</span>
            </h2>
            <form onSubmit={handleAddGoal} className="space-y-2">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Goal title (e.g. Emergency Fund)"
                className="w-full px-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  placeholder="Target metric"
                  className="flex-1 px-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                />
                <input
                  type="date"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  className="px-2 py-2 text-xs font-mono text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                />
                <button type="submit" className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950">
                  Add
                </button>
              </div>
            </form>
            <div className="space-y-3">
              {goals.map((g) => (
                <div key={g.id} className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">{g.title}</span>
                    <button type="button" onClick={() => deleteGoal(g.id)} className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {g.targetLabel} · Due {g.deadline} · {g.progressPct}%
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={g.progressPct}
                    onChange={(e) => updateGoalProgress(g.id, Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Daily Expense Tracker */}
          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-500" aria-hidden="true" />
              <span>Expense Tracker</span>
            </h2>
            <form onSubmit={handleAddExpense} className="space-y-2">
              <input
                type="text"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Item (e.g. Fuel, Groceries)"
                className="w-full px-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="Amount"
                  className="px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                />
                <select
                  value={expCurrency}
                  onChange={(e) => setExpCurrency(e.target.value)}
                  className="px-2 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                >
                  <option value="PKR">PKR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                  <option value="AED">AED</option>
                </select>
                <button type="submit" className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950">
                  Log
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="px-2.5 py-1.5 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                />
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
                />
              </div>
            </form>

            {Object.keys(totalExpenseByCurrency).length > 0 && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                Totals:{' '}
                {Object.entries(totalExpenseByCurrency)
                  .map(([cur, amt]) => `${cur} ${formatNumber(amt, 0)}`)
                  .join(' · ')}
              </div>
            )}

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {expenses.map((ex) => (
                <div key={ex.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">{ex.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">{ex.category} · {ex.date}</div>
                  </div>
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {ex.currency} {formatNumber(ex.amount, 0)}
                    </span>
                    <button type="button" onClick={() => deleteExpense(ex.id)} className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Important Notes */}
          <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <StickyNote className="w-5 h-5 text-emerald-500" aria-hidden="true" />
              <span>Pinned Notes</span>
            </h2>
            <form onSubmit={handleAddNote} className="space-y-2">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note heading..."
                className="w-full px-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
              <textarea
                rows={2}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Quick note, study reminder, or checklist..."
                className="w-full px-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-950 rounded-lg border border-slate-300 dark:border-zinc-700"
              />
              <button type="submit" className="w-full py-2 text-xs font-semibold rounded-lg bg-emerald-400 text-zinc-950">
                Save Note
              </button>
            </form>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {[...notes]
                .sort((a, b) => Number(b.pinned) - Number(a.pinned))
                .map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{n.title}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleNotePin(n.id)}
                          aria-label="Pin note"
                          className={n.pinned ? 'text-emerald-500' : 'text-slate-400 hover:text-emerald-500'}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => deleteNote(n.id)} className="text-slate-400 hover:text-rose-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-zinc-300 whitespace-pre-wrap">{n.content}</p>
                  </div>
                ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
