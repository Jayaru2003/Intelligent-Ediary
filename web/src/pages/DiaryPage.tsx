import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FilePlus2,
  Flame,
  Globe,
  Lightbulb,
  Lock,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { createEntry, deleteEntry, updateEntry } from "../api/entries";
import { createMood } from "../api/moods";
import { DIARY_MOOD_OPTIONS, EntryForm } from "../components/EntryForm";
import { AIRobotMascot, GoldenTrophyIllustration } from "../components/Illustrations";
import { Button, EmptyState, ErrorState, LoadingState, Panel } from "../components/Primitives";
import { recordKeys, useDashboardSummary, useEntries, useMoods } from "../hooks/useRecords";
import type { DiaryEntry, EntryCreate, EntryUpdate } from "../types";
import { formatDate, localDateKey, relativeDate } from "../utils/dates";

const MOOD_META: Record<
  string,
  { emoji: string; score: number; subtitle: string }
> = {
  Happy: { emoji: "😊", score: 4, subtitle: "Keep spreading positivity!" },
  Calm: { emoji: "😌", score: 4, subtitle: "Enjoy this peaceful rhythm." },
  Excited: { emoji: "🤩", score: 5, subtitle: "Channel that bright energy!" },
  Stressed: { emoji: "😟", score: 2, subtitle: "Take a slow breath—you’ve got this." },
  Sad: { emoji: "😢", score: 1, subtitle: "Be gentle with yourself today." },
  Angry: { emoji: "😠", score: 1, subtitle: "Writing it out helps release tension." },
};

const SCORE_TO_MOOD: Record<number, { label: string; emoji: string; subtitle: string }> = {
  1: { label: "Sad", emoji: "😢", subtitle: "Be gentle with yourself today." },
  2: { label: "Stressed", emoji: "😟", subtitle: "Take a slow breath—you’ve got this." },
  3: { label: "Okay", emoji: "😐", subtitle: "Steady and present today." },
  4: { label: "Happy", emoji: "😊", subtitle: "Keep spreading positivity!" },
  5: { label: "Excited", emoji: "🤩", subtitle: "Channel that bright energy!" },
};

function mondayOf(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  d.setHours(0, 0, 0, 0);
  return d;
}

export function DiaryPage() {
  const queryClient = useQueryClient();
  const entriesQuery = useEntries();
  const moodsQuery = useMoods();
  const summaryQuery = useDashboardSummary();

  const [showForm, setShowForm] = useState(true);
  const [editing, setEditing] = useState<DiaryEntry | null>(null);
  const [formResetKey, setFormResetKey] = useState(0);
  const [previewMood, setPreviewMood] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState("");
  const [tab, setTab] = useState<"all" | "published" | "drafts">("all");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  function invalidateDiaryQueries() {
    void queryClient.invalidateQueries({ queryKey: recordKeys.entries });
    void queryClient.invalidateQueries({ queryKey: recordKeys.moods });
    void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
    void queryClient.invalidateQueries({ queryKey: recordKeys.insights });
  }

  const createMutation = useMutation({
    mutationFn: createEntry,
    onSuccess: invalidateDiaryQueries,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EntryUpdate }) =>
      updateEntry(id, payload),
    onSuccess: invalidateDiaryQueries,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEntry,
    onSuccess: invalidateDiaryQueries,
  });

  const allEntries = useMemo(
    () =>
      [...(entriesQuery.data ?? [])].sort(
        (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
      ),
    [entriesQuery.data],
  );

  const draftsCount = useMemo(
    () => allEntries.filter((e) => e.is_draft).length,
    [allEntries],
  );

  const entries = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return allEntries
      .filter((e) => {
        if (tab === "published") return !e.is_draft;
        if (tab === "drafts") return e.is_draft;
        return true;
      })
      .filter((e) => {
        if (!term) return true;
        const tagsStr = (e.tags ?? []).join(" ");
        return `${e.title} ${e.content} ${e.mood ?? ""} ${tagsStr}`
          .toLocaleLowerCase()
          .includes(term);
      })
      .filter((e) => !dateFilter || localDateKey(e.created_at) === dateFilter);
  }, [allEntries, tab, search, dateFilter]);

  const moods = useMemo(
    () =>
      [...(moodsQuery.data ?? [])].sort(
        (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
      ),
    [moodsQuery.data],
  );

  const now = new Date();
  const todayKey = localDateKey(now);
  const todayMood = moods.filter((m) => localDateKey(m.created_at) === todayKey).at(-1);
  const weekStart = mondayOf(now);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    const key = localDateKey(date);
    return {
      date,
      mood: moods.filter((m) => localDateKey(m.created_at) === key).at(-1),
    };
  });

  // Resolve "Your Mood Today" display from live selection -> today's logged mood -> fallback
  const activeMoodDisplay = useMemo(() => {
    const selectedName = previewMood ?? editing?.mood ?? null;
    if (selectedName && MOOD_META[selectedName]) {
      return {
        label: selectedName,
        emoji: MOOD_META[selectedName].emoji,
        subtitle: MOOD_META[selectedName].subtitle,
      };
    }
    if (todayMood) {
      const byName = todayMood.mood ? MOOD_META[todayMood.mood] : undefined;
      if (byName && todayMood.mood) {
        return { label: todayMood.mood, emoji: byName.emoji, subtitle: byName.subtitle };
      }
      const byScore = SCORE_TO_MOOD[todayMood.score] ?? SCORE_TO_MOOD[4];
      return {
        label: todayMood.mood || byScore.label,
        emoji: byScore.emoji,
        subtitle: byScore.subtitle,
      };
    }
    return {
      label: "Check in",
      emoji: "😊",
      subtitle: "Select a mood as you reflect today!",
    };
  }, [previewMood, editing?.mood, todayMood]);

  async function saveEntry(payload: EntryCreate | EntryUpdate) {
    const isDraft = Boolean(payload.is_draft);
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, payload: payload as EntryUpdate });
      setStatusBanner(isDraft ? "Draft updated." : "Diary entry updated!");
    } else {
      await createMutation.mutateAsync(payload as EntryCreate);
      setStatusBanner(isDraft ? "Saved to your drafts." : "Diary entry saved!");
    }

    if (!isDraft && payload.mood && MOOD_META[payload.mood]) {
      try {
        await createMood({
          id: crypto.randomUUID(),
          mood: payload.mood,
          score: MOOD_META[payload.mood].score,
          note: payload.title ? `From diary: ${payload.title}` : null,
        });
        invalidateDiaryQueries();
      } catch {
        // Do not block entry confirmation if mood check-in sync fails
      }
    }

    setEditing(null);
    setPreviewMood(null);
    setFormResetKey((k) => k + 1);
  }

  function closeForm() {
    setEditing(null);
    setPreviewMood(null);
    setFormResetKey((k) => k + 1);
    if (editing) {
      setShowForm(true);
    } else {
      setShowForm(false);
    }
  }

  async function removeEntry(entry: DiaryEntry) {
    if (window.confirm("Delete this diary entry? You can’t undo this action.")) {
      await deleteMutation.mutateAsync(entry.id);
      if (editing?.id === entry.id) {
        setEditing(null);
        setFormResetKey((k) => k + 1);
      }
    }
  }

  if (entriesQuery.isPending || moodsQuery.isPending) {
    return <LoadingState label="Opening your diary…" />;
  }

  if (entriesQuery.isError || moodsQuery.isError) {
    return (
      <ErrorState
        message={getErrorMessage(entriesQuery.error ?? moodsQuery.error)}
        onRetry={() => {
          void entriesQuery.refetch();
          void moodsQuery.refetch();
        }}
      />
    );
  }

  const streakDays = summaryQuery.data?.writing_streak_days ?? 0;
  const aiHeadline =
    summaryQuery.data?.ai_insight.headline ??
    "You’ve had a productive and positive week!";

  const chartCoords = week.map((d, i) => ({
    x: 14 + i * 42,
    y: 86 - (d.mood ? (d.mood.score - 1) * 16 : 16),
    hasData: Boolean(d.mood),
    day: d,
  }));

  return (
    <div className="diary-page">
      <div className="diary-layout">
        <main className="diary-main">
          {showForm ? (
            <Panel className="diary-composer">
              <div className="composer-heading">
                <span className="composer-icon">
                  <Pencil size={24} />
                </span>
                <div>
                  <h1>{editing ? "Edit Diary Entry" : "Create Diary Entry"}</h1>
                  <p>Write down your thoughts, feelings and experiences...</p>
                </div>
                <span className="composer-date">
                  <CalendarDays size={15} />
                  <span>
                    Today &bull;{" "}
                    {formatDate(now.toISOString(), {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </span>
              </div>

              {statusBanner && (
                <div className="diary-status-banner" role="status">
                  <CheckCircle2 size={16} />
                  <span>{statusBanner}</span>
                  <button
                    type="button"
                    aria-label="Dismiss notification"
                    onClick={() => setStatusBanner("")}
                    className="ml-auto text-xs font-bold opacity-75 hover:opacity-100"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <EntryForm
                key={editing ? `edit-${editing.id}` : `new-${formResetKey}`}
                entry={editing ?? undefined}
                saving={createMutation.isPending || updateMutation.isPending}
                onSave={saveEntry}
                onCancel={closeForm}
                onMoodPreviewChange={setPreviewMood}
              />
            </Panel>
          ) : (
            <div className="diary-page-title">
              <div>
                <p className="diary-eyebrow">A PLACE FOR YOUR THOUGHTS</p>
                <h1>Your diary</h1>
                <p>Write it down, come back to it, and notice what matters.</p>
              </div>
              <Button
                onClick={() => {
                  setEditing(null);
                  setShowForm(true);
                }}
              >
                <FilePlus2 size={16} /> New entry
              </Button>
            </div>
          )}

          {/* Recent Entries & Drafts */}
          <section className="diary-list-section">
            <div className="diary-list-heading">
              <div>
                <h2>Recent diary entries</h2>
                <p>Your thoughts, captured along the way</p>
              </div>
              <div className="diary-list-tabs" role="tablist" aria-label="Filter entry status">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "all"}
                  onClick={() => setTab("all")}
                  className={`diary-tab-btn ${tab === "all" ? "active" : ""}`}
                >
                  All ({allEntries.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "published"}
                  onClick={() => setTab("published")}
                  className={`diary-tab-btn ${tab === "published" ? "active" : ""}`}
                >
                  Published
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "drafts"}
                  onClick={() => setTab("drafts")}
                  className={`diary-tab-btn ${tab === "drafts" ? "active" : ""}`}
                >
                  Drafts ({draftsCount})
                </button>
              </div>
            </div>

            <div className="diary-filters">
              <label className="diary-search">
                <Search size={16} />
                <input
                  aria-label="Search your entries"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, text, mood, or tag..."
                />
              </label>
              <input
                aria-label="Filter entries by date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>

            {entries.length === 0 ? (
              <EmptyState
                icon={<BookOpen size={20} />}
                title={
                  search || dateFilter || tab === "drafts"
                    ? "No matching entries"
                    : "Your first page is waiting"
                }
                description={
                  search || dateFilter
                    ? "Try another search or date, or clear the filters."
                    : tab === "drafts"
                      ? "Any entry saved with Save Draft will appear here."
                      : "A few honest words are enough. Start with what’s on your mind today."
                }
                action={
                  !search && !dateFilter && tab !== "drafts" ? (
                    <Button onClick={() => setShowForm(true)}>Write your first entry</Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="diary-entry-list">
                {entries.map((entry) => {
                  const moodObj = DIARY_MOOD_OPTIONS.find((m) => m.id === entry.mood);
                  return (
                    <Panel key={entry.id} className="diary-entry-card">
                      {entry.photo_data && (
                        <img
                          src={entry.photo_data}
                          alt={entry.title || "Diary photo"}
                          className="diary-entry-thumb"
                        />
                      )}
                      <button
                        type="button"
                        className="diary-entry-body"
                        onClick={() => {
                          setEditing(entry);
                          setPreviewMood(entry.mood);
                          setShowForm(true);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <span className="diary-entry-date">
                          <CalendarDays size={13} />
                          {formatDate(entry.created_at)} <span>&middot;</span>
                          <Clock3 size={13} />
                          {relativeDate(entry.created_at)}
                          {entry.is_draft && <span className="entry-draft-badge">Draft</span>}
                          <span className="entry-privacy-badge">
                            {entry.is_private ? <Lock size={11} /> : <Globe size={11} />}
                            {entry.is_private ? "Private" : "Shared"}
                          </span>
                        </span>

                        <strong>{entry.title || "Untitled entry"}</strong>
                        <span className="diary-entry-text">{entry.content}</span>

                        {(moodObj || (entry.tags && entry.tags.length > 0)) && (
                          <div className="diary-entry-chips">
                            {moodObj && (
                              <span className="entry-list-mood-pill">
                                {moodObj.emoji} {moodObj.label}
                              </span>
                            )}
                            {(entry.tags ?? []).map((tag) => (
                              <span key={tag} className="entry-list-tag-pill">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>

                      <div className="diary-entry-actions">
                        <button
                          type="button"
                          aria-label={`Edit ${entry.title || "entry"}`}
                          onClick={() => {
                            setEditing(entry);
                            setPreviewMood(entry.mood);
                            setShowForm(true);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${entry.title || "entry"}`}
                          onClick={() => void removeEntry(entry)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </Panel>
                  );
                })}
              </div>
            )}

            {deleteMutation.isError && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
                {getErrorMessage(deleteMutation.error)}
              </p>
            )}
          </section>
        </main>

        {/* Right Aside Widgets */}
        <aside className="diary-aside">
          {/* 1. Your Mood Today */}
          <Panel className="diary-mood-today">
            <div className="diary-mood-today-top">
              <span className="mood-face" aria-hidden="true">
                {activeMoodDisplay.emoji}
              </span>
              <strong>Your Mood Today</strong>
            </div>
            <h2>{activeMoodDisplay.label}</h2>
            <p>{activeMoodDisplay.subtitle}</p>
          </Panel>

          {/* 2. Weekly Mood Trend */}
          <Panel className="diary-mood-trend">
            <div className="diary-aside-title">
              <strong>Weekly Mood Trend</strong>
              <BarChart3 size={18} />
            </div>
            <div className="diary-mini-chart">
              <div className="mini-grid">
                <i />
                <i />
                <i />
                <i />
              </div>
              <svg viewBox="0 0 280 105" preserveAspectRatio="none" aria-label="Mood trend chart">
                <polyline
                  points={chartCoords.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke="#8052ec"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {chartCoords.map((p, i) => (
                  <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={p.hasData ? 4.8 : 3.6}
                    fill={p.hasData ? "#7646e8" : "#c5b5f2"}
                    stroke="white"
                    strokeWidth="2"
                  />
                ))}
              </svg>
            </div>
            <div className="mini-days">
              {week.map((d) => (
                <span key={d.date.toISOString()}>
                  {d.date.toLocaleDateString(undefined, { weekday: "short" })}
                </span>
              ))}
            </div>
          </Panel>

          {/* 3. AI Insight */}
          <Panel className="diary-ai-insight-card">
            <div className="diary-ai-insight-body">
              <div className="diary-aside-title">
                <span className="insight-bulb-badge" aria-hidden="true">
                  <Lightbulb size={15} />
                </span>
                <strong>AI Insight</strong>
              </div>
              <p>{aiHeadline}</p>
              <Link to="/insights" className="diary-insight-cta">
                View Details <ArrowRight size={14} />
              </Link>
            </div>
            <AIRobotMascot className="diary-aside-bot" />
          </Panel>

          {/* 4. Writing Streak */}
          <Panel className="diary-streak">
            <div className="diary-streak-body">
              <div className="diary-streak-title">
                <span className="streak-flame-badge" aria-hidden="true">
                  <Flame size={17} />
                </span>
                <strong>Writing Streak</strong>
              </div>
              <h2>
                {streakDays} <small>{streakDays === 1 ? "Day" : "Days"}</small>
              </h2>
              <p>{streakDays > 0 ? "Great job!" : "Write today to start your streak!"}</p>
            </div>
            <GoldenTrophyIllustration className="diary-streak-trophy" />
          </Panel>
        </aside>
      </div>
    </div>
  );
}
