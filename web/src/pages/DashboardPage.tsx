import { useMemo } from "react";
import {
  ArrowRight,
  BookHeart,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flower2,
  Heart,
  Lightbulb,
  ListTodo,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { EmptyState, ErrorState, LoadingState, Panel } from "../components/Primitives";
import { useEntries, useMoods, useTasks } from "../hooks/useRecords";
import { formatDate, localDateKey, relativeDate } from "../utils/dates";
import type { MoodRecord } from "../types";

const moodFaces = ["😔", "😕", "😐", "🙂", "😊"];
const moodWords = ["Rough", "Low", "Okay", "Good", "Great"];

function mondayOf(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

function moodForDay(moods: MoodRecord[], date: Date) {
  const key = localDateKey(date);
  return moods
    .filter((mood) => localDateKey(mood.created_at) === key)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
}

export function DashboardPage() {
  const entriesQuery = useEntries();
  const tasksQuery = useTasks();
  const moodsQuery = useMoods();
  const loading = entriesQuery.isPending || tasksQuery.isPending || moodsQuery.isPending;
  const error = entriesQuery.error ?? tasksQuery.error ?? moodsQuery.error;
  const entries = useMemo(
    () => [...(entriesQuery.data ?? [])].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)),
    [entriesQuery.data],
  );
  const allTasks = tasksQuery.data ?? [];
  const openTasks = useMemo(
    () => [...allTasks].filter((task) => !task.done).sort((a, b) => {
      if (!a.due_at) return b.due_at ? 1 : Date.parse(b.created_at) - Date.parse(a.created_at);
      if (!b.due_at) return -1;
      return Date.parse(a.due_at) - Date.parse(b.due_at);
    }),
    [allTasks],
  );
  const moods = moodsQuery.data ?? [];
  const now = new Date();
  const weekStart = mondayOf(now);
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return { date, mood: moodForDay(moods, date) };
  });
  const todayMood = moodForDay(moods, now);
  const averageMood = moods.length
    ? Math.round(moods.reduce((sum, mood) => sum + mood.score, 0) / moods.length)
    : 0;
  const completion = allTasks.length ? Math.round((allTasks.filter((task) => task.done).length / allTasks.length) * 100) : 0;
  const entryCountThisWeek = entries.filter((entry) => Date.parse(entry.created_at) >= weekStart.getTime()).length;

  if (loading) return <LoadingState label="Gathering your daybook…" />;
  if (error) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={() => {
          void entriesQuery.refetch();
          void tasksQuery.refetch();
          void moodsQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="dashboard-page">
      <section className="dash-welcome">
        <div>
          <p className="dash-eyebrow"><span />{formatDate(now.toISOString(), { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1>A fresh page, a new day <span>✦</span></h1>
          <p className="dash-subtitle">Make a little room for yourself and notice how far you’ve come.</p>
        </div>
        <Link className="dash-primary" to="/diary"><BookHeart size={17} /> New diary entry</Link>
      </section>

      <section className="dash-hero">
        <div className="dash-hero-copy">
          <p className="dash-kicker"><Sparkles size={14} /> A MOMENT FOR YOU</p>
          <h2>“The secret of getting ahead<br className="hidden sm:block" /> is getting started.”</h2>
          <p>Take a breath. Notice how far you’ve come.<br className="hidden sm:block" /> Your story is still being written.</p>
          <Link to="/diary">Write today’s reflection <ArrowRight size={16} /></Link>
        </div>
        <div className="dash-landscape" aria-hidden="true"><i /><b /><span>✿</span><em>✦</em></div>
      </section>

      <section className="dash-stats" aria-label="Your daybook at a glance">
        <article className="dash-stat"><span className="dash-stat-icon lavender"><BookHeart size={18} /></span><strong>{entries.length}</strong><small>Diary entries</small><span className="dash-stat-foot">{entryCountThisWeek} this week</span></article>
        <article className="dash-stat"><span className="dash-stat-icon peach"><Heart size={18} /></span><strong>{todayMood ? moodWords[todayMood.score - 1] ?? todayMood.mood : "—"} {todayMood && <span className="dash-emoji">{moodFaces[todayMood.score - 1]}</span>}</strong><small>Today’s mood</small><span className="dash-stat-foot">{todayMood ? "Thanks for checking in" : "A moment for yourself"}</span></article>
        <article className="dash-stat"><span className="dash-stat-icon blue"><CheckCircle2 size={18} /></span><strong>{allTasks.filter((task) => task.done).length}<span className="dash-total">/{allTasks.length}</span></strong><small>Tasks completed</small><div className="dash-progress"><i style={{ width: `${completion}%` }} /></div></article>
        <article className="dash-stat"><span className="dash-stat-icon mint"><Zap size={18} /></span><strong>{moods.length ? `${moods.length} check-in${moods.length === 1 ? "" : "s"}` : "Start today"}</strong><small>Mood check-ins</small><span className="dash-stat-foot">{averageMood ? `Average: ${moodWords[averageMood - 1].toLowerCase()}` : "Your feelings, over time"}</span></article>
      </section>

      <section className="dash-grid">
        <div className="dash-main-column">
          <div className="dash-section-heading"><div><h2>Your week at a glance</h2><p>A little check-in with yourself</p></div><Link to="/mood">Mood history <ArrowRight size={15} /></Link></div>
          <Panel className="dash-panel dash-mood-panel">
            <div className="dash-panel-head"><div><strong>Your mood this week</strong><span>Notice the little things</span></div><span className="dash-week-label">This week</span></div>
            <div className="dash-mood-week">
              {weekDays.map(({ date, mood }) => (
                <Link key={localDateKey(date)} to="/mood" className={`dash-mood-day ${localDateKey(date) === localDateKey(now) ? "today" : ""}`} aria-label={`${date.toLocaleDateString(undefined, { weekday: "long" })}${mood ? `, ${moodWords[mood.score - 1] ?? mood.mood}` : ", no mood check-in"}`}>
                  <span>{date.toLocaleDateString(undefined, { weekday: "narrow" })}</span><b>{mood ? moodFaces[mood.score - 1] ?? "🙂" : "·"}</b><small>{date.getDate()}</small>
                </Link>
              ))}
            </div>
            <div className="dash-mood-note"><span><Flower2 size={16} /></span><p><strong>{todayMood ? `You’re feeling ${moodWords[todayMood.score - 1]?.toLowerCase() ?? "present"}.` : "Make a small check-in."}</strong> {todayMood?.note || "Every feeling has a place here. Take a moment to notice what’s coming up."}</p></div>
          </Panel>

          <div className="dash-section-heading dash-entry-heading"><div><h2>Recent diary entries</h2><p>Your thoughts, captured along the way</p></div><Link to="/diary">All entries <ArrowRight size={15} /></Link></div>
          {entries.length === 0 ? (
            <EmptyState icon={<BookOpen size={20} />} title="Your story starts with a sentence" description="Save a thought from today, however small." action={<Link to="/diary" className="font-semibold text-forest hover:underline">Write your first entry</Link>} />
          ) : (
            <div className="dash-entries">
              {entries.slice(0, 3).map((entry, index) => (
                <Link key={entry.id} to="/diary" className="dash-entry">
                  <span className={`dash-entry-icon ${index % 2 ? "peach" : "lavender"}`}><BookOpen size={17} /></span>
                  <span className="dash-entry-content"><small><Clock3 size={12} /> {relativeDate(entry.created_at)} · {formatDate(entry.created_at, { hour: "numeric", minute: "2-digit" })}</small><strong>{entry.title || "Untitled entry"}</strong><span>{entry.content}</span></span>
                  <ArrowRight className="dash-entry-arrow" size={16} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <aside className="dash-side-column">
          <Panel className="dash-panel dash-tasks-panel">
            <div className="dash-panel-title"><div><h2>Today’s focus</h2><p>Make space for what matters</p></div><ListTodo size={19} /></div>
            <div className="dash-task-progress-label"><span>{allTasks.filter((task) => task.done).length} of {allTasks.length} completed</span><b>{completion}%</b></div>
            <div className="dash-progress"><i style={{ width: `${completion}%` }} /></div>
            {openTasks.length ? <ul className="dash-task-list">{openTasks.slice(0, 4).map((task) => <li key={task.id}><span className="dash-task-dot" /><span><strong>{task.title}</strong>{task.due_at && <small>Due {relativeDate(task.due_at)}</small>}</span></li>)}</ul> : <p className="dash-no-tasks">Nothing waiting on you. Enjoy the breathing room.</p>}
            <Link className="dash-add-task" to="/tasks">View your tasks <ArrowRight size={14} /></Link>
          </Panel>

          <div className="dash-ai-card"><div className="dash-ai-label"><Sparkles size={15} /> YOUR AI COMPANION</div><h2>A little insight<br />just for you.</h2><p>Notice patterns in your thoughts and turn reflections into meaningful growth.</p><span className="dash-ai-note">Coming in a later phase</span><Sparkles className="dash-ai-decoration" size={86} /></div>

          <Panel className="dash-panel dash-reminders"><div className="dash-panel-title"><div><h2>Gentle reminders</h2><p>Small things to remember</p></div><span>✧</span></div><div className="dash-reminder"><span><TrendingUp size={16} /></span><p><strong>You’re showing up for yourself</strong><small>{entries.length ? `You’ve saved ${entries.length} ${entries.length === 1 ? "reflection" : "reflections"}. Each one counts.` : "Your first reflection can be just a sentence."}</small></p></div><div className="dash-reminder"><span><Lightbulb size={16} /></span><p><strong>Take it one day at a time</strong><small>Your diary and mood notes are here whenever you need them.</small></p></div></Panel>
        </aside>
      </section>
    </div>
  );
}
