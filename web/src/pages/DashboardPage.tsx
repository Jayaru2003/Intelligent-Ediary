import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  Flame,
  Lightbulb,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { updateTask } from "../api/tasks";
import {
  AIRobotMascot,
  DiaryThumbnail,
  GoldenTrophyIllustration,
  HeroLeftCharacter,
  HeroRightFlora,
} from "../components/Illustrations";
import { EmptyState, ErrorState, LoadingState } from "../components/Primitives";
import { recordKeys, useDashboardSummary, useEntries, useTasks } from "../hooks/useRecords";
import type { DiaryTask, MoodDayPoint } from "../types";
import { formatDate, relativeDate } from "../utils/dates";

const SCORE_EMOJIS: Record<number, string> = {
  1: "😢",
  2: "😕",
  3: "😐",
  4: "😊",
  5: "😍",
};

const SENTIMENT_BADGE_STYLE: Record<string, { bg: string; emoji: string }> = {
  Happy: { bg: "badge-happy", emoji: "😊" },
  Excited: { bg: "badge-excited", emoji: "✨" },
  Calm: { bg: "badge-calm", emoji: "🌿" },
  Reflective: { bg: "badge-reflective", emoji: "💭" },
  Low: { bg: "badge-low", emoji: "🌧️" },
  Neutral: { bg: "badge-calm", emoji: "📝" },
};

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(i - 1, 0)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(i + 2, coords.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function dueBadgeClass(dueAt: string | null): string {
  if (!dueAt) return "due-muted";
  const label = relativeDate(dueAt).toLowerCase();
  if (label === "today" || label === "overdue") return "due-today";
  return "due-upcoming";
}

export function DashboardPage() {
  const queryClient = useQueryClient();
  const summaryQuery = useDashboardSummary();
  const entriesQuery = useEntries();
  const tasksQuery = useTasks();

  const [hoveredDay, setHoveredDay] = useState<MoodDayPoint | null>(null);

  const toggleTaskMutation = useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) => updateTask(id, { done }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.tasks });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
    },
  });

  const recentEntries = useMemo(
    () =>
      [...(entriesQuery.data ?? [])]
        .filter((e) => !e.is_draft)
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
        .slice(0, 2),
    [entriesQuery.data],
  );

  const upcomingTasks = useMemo(
    () =>
      [...(tasksQuery.data ?? [])]
        .sort((a, b) => {
          if (a.done !== b.done) return Number(a.done) - Number(b.done);
          if (a.due_at && b.due_at) return Date.parse(a.due_at) - Date.parse(b.due_at);
          if (a.due_at) return -1;
          if (b.due_at) return 1;
          return Date.parse(b.created_at) - Date.parse(a.created_at);
        })
        .slice(0, 3),
    [tasksQuery.data],
  );

  const loading = summaryQuery.isPending || entriesQuery.isPending || tasksQuery.isPending;
  const error = summaryQuery.error ?? entriesQuery.error ?? tasksQuery.error;

  if (loading) return <LoadingState label="Gathering your daybook…" />;
  if (error || !summaryQuery.data) {
    return (
      <ErrorState
        message={error ? getErrorMessage(error) : "Could not load dashboard summary."}
        onRetry={() => {
          void summaryQuery.refetch();
          void entriesQuery.refetch();
          void tasksQuery.refetch();
        }}
      />
    );
  }

  const summary = summaryQuery.data;
  const now = new Date();
  const firstName = (summary.display_name || "Friend").split(" ")[0];
  const moodWeek = summary.mood_week;

  // Compute SVG chart coordinates on a 640x190 plot
  const plotLeft = 36;
  const plotStep = 94;
  const plotBottom = 162;
  const scoreStep = 33;

  const chartCoords = moodWeek.map((day, idx) => {
    const score = day.score ?? 3;
    return {
      x: plotLeft + idx * plotStep,
      y: plotBottom - (score - 1) * scoreStep,
      hasData: day.score !== null,
      day,
    };
  });

  const linePath = buildSmoothPath(chartCoords.map(({ x, y }) => ({ x, y })));
  const areaPath = `${linePath} L ${chartCoords[chartCoords.length - 1].x} ${plotBottom + 14} L ${chartCoords[0].x} ${plotBottom + 14} Z`;

  const currentMoodLabel = summary.current_mood?.mood ?? "Check in";
  const currentMoodEmoji = summary.current_mood
    ? SCORE_EMOJIS[summary.current_mood.score] ?? "😊"
    : "🙂";

  async function handleToggleTask(task: DiaryTask) {
    await toggleTaskMutation.mutateAsync({ id: task.id, done: !task.done });
  }

  return (
    <div className="dashboard-page">
      {/* Hero Welcome Banner */}
      <section className="dash-hero-banner">
        <HeroLeftCharacter className="dash-hero-char" />
        <HeroRightFlora className="dash-hero-flora" />
        <div className="dash-hero-center">
          <h1>
            Welcome back, {firstName}! <span aria-hidden="true">👋</span>
          </h1>
          <p>Keep going! Your journey of self-discovery is amazing.</p>
        </div>
        <div className="dash-date-pill">
          <CalendarDays size={16} />
          <span>
            {formatDate(now.toISOString(), {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section className="dash-kpi-grid" aria-label="Your daybook at a glance">
        <article className="dash-kpi-card">
          <span className="kpi-icon kpi-purple">
            <BookOpen size={22} />
          </span>
          <div className="kpi-body">
            <strong>{summary.total_entries}</strong>
            <small>Total Entries</small>
            <span className="kpi-foot positive">
              <TrendingUp size={13} /> +{summary.entries_this_week} this week
            </span>
          </div>
        </article>

        <article className="dash-kpi-card">
          <span className="kpi-icon kpi-yellow" aria-hidden="true">
            <span className="text-2xl leading-none">{currentMoodEmoji}</span>
          </span>
          <div className="kpi-body">
            <strong>{currentMoodLabel}</strong>
            <small>Current Mood</small>
            <span className="kpi-foot muted">
              {summary.current_mood
                ? `Score ${summary.current_mood.score}/5`
                : "Log your mood today"}
            </span>
          </div>
        </article>

        <article className="dash-kpi-card">
          <span className="kpi-icon kpi-orange">
            <Flame size={22} />
          </span>
          <div className="kpi-body">
            <strong>
              {summary.writing_streak_days}{" "}
              {summary.writing_streak_days === 1 ? "Day" : "Days"}
            </strong>
            <small>Writing Streak</small>
            <span className="kpi-foot positive">
              {summary.streak_delta > 0 ? `↑ +${summary.streak_delta} today` : "Keep it going"}
            </span>
          </div>
        </article>

        <article className="dash-kpi-card">
          <span className="kpi-icon kpi-mint">
            <CheckCircle2 size={22} />
          </span>
          <div className="kpi-body">
            <strong>{summary.tasks_pending}</strong>
            <small>Tasks Pending</small>
            <span className="kpi-foot amber">
              → {summary.tasks_due_today} due today
            </span>
          </div>
        </article>
      </section>

      {/* Middle Row: Mood Chart + AI Insights */}
      <section className="dash-mid-grid">
        <article className="dash-card dash-mood-card">
          <div className="dash-card-header">
            <div className="dash-card-title">
              <BarChart3 size={20} className="title-accent" />
              <h2>Your Mood This Week</h2>
            </div>
            <Link to="/mood" className="dash-pill-link">
              View Details <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mood-spline-wrap" role="img" aria-label="Mood chart for this week">
            <div className="mood-y-axis" aria-hidden="true">
              <span>5</span>
              <span>4</span>
              <span>3</span>
              <span>2</span>
              <span>1</span>
            </div>

            <div className="mood-plot-area">
              <div className="mood-grid-lines" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <svg viewBox="0 0 640 190" preserveAspectRatio="none" className="mood-svg">
                <defs>
                  <linearGradient id="moodAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9062F8" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="#9062F8" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="moodStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7C4CE8" />
                    <stop offset="50%" stopColor="#9C65F3" />
                    <stop offset="100%" stopColor="#6D3DE0" />
                  </linearGradient>
                </defs>

                <path d={areaPath} fill="url(#moodAreaFill)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="url(#moodStroke)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {chartCoords.map(({ x, y, hasData, day }) => (
                  <g
                    key={day.date}
                    className="mood-point-group"
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={hasData ? 6.5 : 4.5}
                      fill={hasData ? "#7444E6" : "#CFC2F5"}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <text
                      x={x}
                      y={y - 16}
                      textAnchor="middle"
                      fontSize={hasData ? "22" : "15"}
                      opacity={hasData ? 1 : 0.45}
                    >
                      {hasData && day.score ? SCORE_EMOJIS[day.score] : "•"}
                    </text>
                  </g>
                ))}
              </svg>

              <div className="mood-x-axis">
                {moodWeek.map((d) => (
                  <span key={d.date}>{d.day}</span>
                ))}
              </div>
            </div>
          </div>

          {hoveredDay && (
            <div className="mood-hover-bar">
              <strong>
                {hoveredDay.day} ({hoveredDay.date}):
              </strong>{" "}
              {hoveredDay.score
                ? `${hoveredDay.mood ?? "Checked in"} — ${hoveredDay.score}/5${hoveredDay.note ? ` · “${hoveredDay.note}”` : ""}`
                : "No mood logged yet for this day."}
            </div>
          )}
        </article>

        <article className="dash-card dash-ai-card">
          <div className="dash-card-header">
            <div className="dash-card-title">
              <Sparkles size={20} className="text-amber-400" />
              <h2>AI Insights</h2>
            </div>
            <Link to="/insights" className="dash-pill-link">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ai-card-content">
            <div className="ai-bot-wrap">
              <AIRobotMascot className="h-44 w-32" />
            </div>

            <div className="ai-bubbles">
              <div className="ai-bubble-main">
                <p>{summary.ai_insight.headline}</p>
              </div>
              <div className="ai-bubble-tip">
                <Lightbulb size={20} className="shrink-0 text-amber-400" />
                <p>{summary.ai_insight.tip} 💜</p>
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Bottom Row: Upcoming Tasks | Recent Diary Entries | Your Weekly Summary */}
      <section className="dash-bottom-grid">
        {/* Upcoming Tasks */}
        <article className="dash-card">
          <div className="dash-card-header">
            <div className="dash-card-title">
              <CheckSquare size={19} className="title-accent" />
              <h2>Upcoming Tasks</h2>
            </div>
            <Link to="/tasks" className="dash-pill-link">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={<CheckSquare size={18} />}
                title="All caught up"
                description="Add a task whenever something needs your attention."
                action={
                  <Link to="/tasks" className="dash-pill-link">
                    Add a task <ArrowRight size={13} />
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="dash-tasks-list">
              {upcomingTasks.map((task) => (
                <li key={task.id} className="dash-task-row">
                  <button
                    type="button"
                    aria-label={
                      task.done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`
                    }
                    aria-pressed={task.done}
                    disabled={toggleTaskMutation.isPending}
                    onClick={() => void handleToggleTask(task)}
                    className={`dash-task-check ${task.done ? "checked" : ""}`}
                  >
                    {task.done && <Check size={13} strokeWidth={3} />}
                  </button>
                  <Link
                    to="/tasks"
                    className={`dash-task-title ${task.done ? "done" : ""}`}
                  >
                    {task.title}
                  </Link>
                  {task.due_at && (
                    <span className={`dash-task-due ${dueBadgeClass(task.due_at)}`}>
                      {relativeDate(task.due_at)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Recent Diary Entries */}
        <article className="dash-card">
          <div className="dash-card-header">
            <div className="dash-card-title">
              <BookOpen size={19} className="title-accent" />
              <h2>Recent Diary Entries</h2>
            </div>
            <Link to="/diary" className="dash-pill-link">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {recentEntries.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={<BookOpen size={18} />}
                title="Start with a sentence"
                description="Capture a peaceful moment or highlight from today."
                action={
                  <Link to="/diary" className="dash-pill-link">
                    Write entry <ArrowRight size={13} />
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="dash-recent-entries">
              {recentEntries.map((entry, idx) => {
                const label = entry.sentiment_label || "Calm";
                const badge = SENTIMENT_BADGE_STYLE[label] ?? SENTIMENT_BADGE_STYLE.Calm;
                return (
                  <Link key={entry.id} to="/diary" className="dash-diary-item">
                    <div className="dash-diary-thumb">
                      {entry.photo_data ? (
                        <img
                          src={entry.photo_data}
                          alt={entry.title || "Diary thumbnail"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <DiaryThumbnail variant={idx + entry.title.length} />
                      )}
                    </div>
                    <div className="dash-diary-info">
                      <h3>{entry.title || "Untitled entry"}</h3>
                      <p>{entry.content}</p>
                      <div className="dash-diary-meta">
                        <span className="dash-diary-date">
                          <Calendar size={12} />
                          {formatDate(entry.created_at, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <span className={`dash-sentiment-pill ${badge.bg}`}>
                          {badge.emoji} {label}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </article>

        {/* Your Weekly Summary */}
        <article className="dash-card dash-summary-card">
          <div className="dash-card-header">
            <div className="dash-card-title">
              <BarChart3 size={19} className="title-accent" />
              <h2>Your Weekly Summary</h2>
            </div>
          </div>

          <div className="dash-summary-body">
            <p>{summary.weekly_summary.narrative}</p>
            <GoldenTrophyIllustration className="h-28 w-28 shrink-0" />
          </div>

          <Link to="/insights" className="dash-summary-cta">
            View Full Summary <ArrowRight size={15} />
          </Link>
        </article>
      </section>
    </div>
  );
}
