import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Dumbbell,
  Droplets,
  FileText,
  ListTodo,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";

import { createTask, deleteTask, updateTask } from "../api/tasks";
import { getErrorMessage } from "../api/client";
import { TaskForm } from "../components/TaskForm";
import { LoadingState, ErrorState } from "../components/Primitives";
import { useTasks, recordKeys } from "../hooks/useRecords";
import type { DiaryTask, TaskCreate, TaskUpdate } from "../types";
import { formatDate, relativeDate } from "../utils/dates";

type FilterTab = "all" | "today" | "thisWeek" | "completed";

const TASK_ICONS: Record<string, typeof FileText> = {
  report: FileText,
  research: BookOpen,
  presentation: FileText,
  exercise: Dumbbell,
  water: Droplets,
  plan: Calendar,
  default: ListTodo,
};

function getTaskIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("report") || lower.includes("finish")) return TASK_ICONS.report;
  if (lower.includes("research") || lower.includes("read") || lower.includes("study"))
    return TASK_ICONS.research;
  if (lower.includes("presentation") || lower.includes("slides")) return TASK_ICONS.presentation;
  if (lower.includes("exercise") || lower.includes("workout") || lower.includes("gym"))
    return TASK_ICONS.exercise;
  if (lower.includes("water") || lower.includes("drink")) return TASK_ICONS.water;
  if (lower.includes("plan") || lower.includes("schedule")) return TASK_ICONS.plan;
  return TASK_ICONS.default;
}

function getStatusBadge(task: DiaryTask) {
  if (task.done) {
    return { label: "Completed", className: "task-badge-completed" };
  }
  if (task.due_at) {
    const now = new Date();
    const due = new Date(task.due_at);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    const diffDays = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);

    if (diffDays < 0) return { label: "Overdue", className: "task-badge-overdue" };
    if (diffDays === 0) return { label: "Today", className: "task-badge-today" };
    if (diffDays <= 7) return { label: "This Week", className: "task-badge-week" };
  }
  return { label: "Pending", className: "task-badge-pending" };
}

export function TasksPage() {
  const queryClient = useQueryClient();
  const tasksQuery = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DiaryTask | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<"due" | "created">("due");

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.tasks });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TaskUpdate }) => updateTask(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.tasks });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.tasks });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
    },
  });

  const allTasks = useMemo(
    () =>
      [...(tasksQuery.data ?? [])].sort((a, b) => {
        if (sortBy === "due") {
          if (a.done !== b.done) return Number(a.done) - Number(b.done);
          if (!a.due_at) return b.due_at ? 1 : Date.parse(b.created_at) - Date.parse(a.created_at);
          if (!b.due_at) return -1;
          return Date.parse(a.due_at) - Date.parse(b.due_at);
        }
        return Date.parse(b.created_at) - Date.parse(a.created_at);
      }),
    [tasksQuery.data, sortBy],
  );

  const stats = useMemo(() => {
    const total = allTasks.length;
    const completed = allTasks.filter((t) => t.done).length;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const overdue = allTasks.filter((t) => {
      if (t.done || !t.due_at) return false;
      return new Date(t.due_at) < today;
    }).length;
    const pending = total - completed;
    return { total, completed, pending, overdue };
  }, [allTasks]);

  const filteredTasks = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));

    switch (activeTab) {
      case "today":
        return allTasks.filter((t) => {
          if (!t.due_at) return false;
          const due = new Date(t.due_at);
          const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
          return dueDay.getTime() === today.getTime();
        });
      case "thisWeek":
        return allTasks.filter((t) => {
          if (!t.due_at) return false;
          const due = new Date(t.due_at);
          return due >= today && due <= endOfWeek;
        });
      case "completed":
        return allTasks.filter((t) => t.done);
      default:
        return allTasks;
    }
  }, [allTasks, activeTab]);

  const todayCount = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return allTasks.filter((t) => {
      if (!t.due_at) return false;
      const due = new Date(t.due_at);
      const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
      return dueDay.getTime() === today.getTime();
    }).length;
  }, [allTasks]);

  const thisWeekCount = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
    return allTasks.filter((t) => {
      if (!t.due_at) return false;
      const due = new Date(t.due_at);
      return due >= today && due <= endOfWeek;
    }).length;
  }, [allTasks]);

  const upcomingTasks = useMemo(() => {
    const now = new Date();
    return allTasks
      .filter((t) => !t.done && t.due_at && new Date(t.due_at) >= now)
      .slice(0, 3);
  }, [allTasks]);

  function closeForm() {
    setShowForm(false);
    setEditing(null);
  }

  async function saveTask(payload: TaskCreate | TaskUpdate) {
    if (editing)
      await updateMutation.mutateAsync({ id: editing.id, payload: payload as TaskUpdate });
    else await createMutation.mutateAsync(payload as TaskCreate);
    closeForm();
  }

  async function toggleTask(task: DiaryTask) {
    await updateMutation.mutateAsync({ id: task.id, payload: { done: !task.done } });
  }

  async function removeTask(task: DiaryTask) {
    if (window.confirm(`Delete "${task.title}"? You can't undo this action.`))
      await deleteMutation.mutateAsync(task.id);
  }

  if (tasksQuery.isPending) return <LoadingState label="Gathering your to-dos..." />;
  if (tasksQuery.isError)
    return (
      <ErrorState
        message={getErrorMessage(tasksQuery.error)}
        onRetry={() => void tasksQuery.refetch()}
      />
    );

  const completionPercent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="tasks-page">
      {/* Page Header */}
      <div className="tasks-header">
        <div className="tasks-header-left">
          <div className="tasks-header-icon">
            <CheckCircle2 size={26} />
          </div>
          <div>
            <h1>My Tasks</h1>
            <p>Organize your day, achieve your goals</p>
          </div>
        </div>
        <button
          className="tasks-add-btn"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
          }}
        >
          <Plus size={18} />
          Add New Task
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="tasks-form-panel">
          <h2>{editing ? "Edit Task" : "Add New Task"}</h2>
          <TaskForm
            task={editing ?? undefined}
            saving={createMutation.isPending || updateMutation.isPending}
            onSave={saveTask}
            onCancel={closeForm}
          />
        </div>
      )}

      {/* KPI Cards */}
      <div className="tasks-kpi-grid">
        <div className="tasks-kpi-card kpi-total">
          <div className="tasks-kpi-icon-wrap purple">
            <CheckCircle2 size={22} />
          </div>
          <div className="tasks-kpi-info">
            <strong>{stats.total}</strong>
            <small>Total Tasks</small>
          </div>
        </div>
        <div className="tasks-kpi-card kpi-completed">
          <div className="tasks-kpi-icon-wrap green">
            <Check size={22} />
          </div>
          <div className="tasks-kpi-info">
            <strong>{stats.completed}</strong>
            <small>Completed</small>
          </div>
        </div>
        <div className="tasks-kpi-card kpi-pending">
          <div className="tasks-kpi-icon-wrap amber">
            <Clock size={22} />
          </div>
          <div className="tasks-kpi-info">
            <strong>{stats.pending}</strong>
            <small>Pending</small>
          </div>
        </div>
        <div className="tasks-kpi-card kpi-overdue">
          <div className="tasks-kpi-icon-wrap red">
            <AlertCircle size={22} />
          </div>
          <div className="tasks-kpi-info">
            <strong>{stats.overdue}</strong>
            <small>Overdue</small>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="tasks-content-grid">
        {/* Left: Task List */}
        <div className="tasks-list-column">
          {/* Filter Tabs + Sort */}
          <div className="tasks-filters-row">
            <div className="tasks-tabs">
              <button
                className={`tasks-tab ${activeTab === "all" ? "active" : ""}`}
                onClick={() => setActiveTab("all")}
              >
                All Tasks ({stats.total})
              </button>
              <button
                className={`tasks-tab ${activeTab === "today" ? "active" : ""}`}
                onClick={() => setActiveTab("today")}
              >
                Today ({todayCount})
              </button>
              <button
                className={`tasks-tab ${activeTab === "thisWeek" ? "active" : ""}`}
                onClick={() => setActiveTab("thisWeek")}
              >
                This Week ({thisWeekCount})
              </button>
              <button
                className={`tasks-tab ${activeTab === "completed" ? "active" : ""}`}
                onClick={() => setActiveTab("completed")}
              >
                Completed ({stats.completed})
              </button>
            </div>
            <div className="tasks-sort">
              <span>Sort by:</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "due" | "created")}>
                <option value="due">Due Date</option>
                <option value="created">Created</option>
              </select>
            </div>
          </div>

          {/* Task Items */}
          <div className="tasks-item-list">
            {filteredTasks.length === 0 ? (
              <div className="tasks-empty">
                <Target size={32} />
                <h3>No tasks here</h3>
                <p>Add a task to get started on your goals.</p>
              </div>
            ) : (
              filteredTasks.map((task) => {
                const badge = getStatusBadge(task);
                const Icon = getTaskIcon(task.title);
                return (
                  <div key={task.id} className={`tasks-item ${task.done ? "is-done" : ""}`}>
                    <button
                      className={`tasks-check ${task.done ? "checked" : ""}`}
                      onClick={() => void toggleTask(task)}
                      disabled={updateMutation.isPending}
                      aria-label={task.done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`}
                    >
                      {task.done && <Check size={14} />}
                    </button>
                    <div className="tasks-item-icon">
                      <Icon size={18} />
                    </div>
                    <div className="tasks-item-body">
                      <strong className={task.done ? "line-through" : ""}>{task.title}</strong>
                      {task.description && <span>{task.description}</span>}
                    </div>
                    <div className={`tasks-badge ${badge.className}`}>
                      {badge.label === "Overdue" && <AlertCircle size={12} />}
                      {badge.label === "Completed" && <CheckCircle2 size={12} />}
                      {badge.label === "Today" && <Calendar size={12} />}
                      {badge.label === "This Week" && <Calendar size={12} />}
                      {badge.label === "Pending" && <Clock size={12} />}
                      {badge.label}
                    </div>
                    <span className="tasks-item-date">
                      {task.due_at ? formatDate(task.due_at, { month: "short", day: "numeric", year: "numeric" }) : "No date"}
                    </span>
                    <div className="tasks-item-actions">
                      <button
                        className="tasks-action-btn edit"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => {
                          setEditing(task);
                          setShowForm(true);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="tasks-action-btn delete"
                        aria-label={`Delete ${task.title}`}
                        disabled={deleteMutation.isPending}
                        onClick={() => void removeTask(task)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="tasks-sidebar">
          {/* Task Overview Donut */}
          <div className="tasks-overview-card">
            <h2>
              <Target size={18} className="text-purple-500" />
              Task Overview
            </h2>
            <div className="tasks-donut-wrap">
              <svg viewBox="0 0 120 120" className="tasks-donut">
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--ed-border)" strokeWidth="10" />
                {stats.total > 0 && (
                  <>
                    <circle
                      cx="60" cy="60" r="50"
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="10"
                      strokeDasharray={`${(stats.completed / stats.total) * 314} 314`}
                      strokeDashoffset="0"
                      transform="rotate(-90 60 60)"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="60" cy="60" r="50"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="10"
                      strokeDasharray={`${((stats.pending - stats.overdue) / stats.total) * 314} 314`}
                      strokeDashoffset={`${-(stats.completed / stats.total) * 314}`}
                      transform="rotate(-90 60 60)"
                      strokeLinecap="round"
                    />
                    {stats.overdue > 0 && (
                      <circle
                        cx="60" cy="60" r="50"
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="10"
                        strokeDasharray={`${(stats.overdue / stats.total) * 314} 314`}
                        strokeDashoffset={`${-((stats.completed + stats.pending - stats.overdue) / stats.total) * 314}`}
                        transform="rotate(-90 60 60)"
                        strokeLinecap="round"
                      />
                    )}
                  </>
                )}
                <text x="60" y="56" textAnchor="middle" className="donut-percent">{completionPercent}%</text>
              </svg>
              <div className="tasks-legend">
                <span><i className="dot-green" /> Completed <b>{stats.completed}</b></span>
                <span><i className="dot-amber" /> Pending <b>{stats.pending - stats.overdue}</b></span>
                <span><i className="dot-red" /> Overdue <b>{stats.overdue}</b></span>
              </div>
            </div>
          </div>

          {/* Upcoming Tasks */}
          <div className="tasks-upcoming-card">
            <div className="tasks-upcoming-header">
              <h2>
                <Calendar size={18} className="text-purple-500" />
                Upcoming Tasks
              </h2>
              {upcomingTasks.length > 0 && (
                <button className="tasks-view-all" onClick={() => setActiveTab("thisWeek")}>
                  View All <ChevronRight size={14} />
                </button>
              )}
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="tasks-upcoming-empty">No upcoming tasks. Nice work!</p>
            ) : (
              <div className="tasks-upcoming-list">
                {upcomingTasks.map((task) => (
                  <div key={task.id} className="tasks-upcoming-item">
                    <div className="tasks-upcoming-dot" />
                    <div className="tasks-upcoming-info">
                      <strong>{task.title}</strong>
                      <span>
                        {task.due_at
                          ? `${relativeDate(task.due_at)} · ${formatDate(task.due_at, {
                              hour: "numeric",
                              minute: "2-digit",
                            })}`
                          : "No date"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Productivity Tip */}
          <div className="tasks-tip-card">
            <div className="tasks-tip-icon">
              <Sparkles size={22} />
            </div>
            <strong>Productivity Tip</strong>
            <p>Break big tasks into smaller steps. You'll achieve more!</p>
          </div>

          {/* Encouragement */}
          <div className="tasks-encouragement-card">
            <strong>You're on track!</strong>
            <p>Keep going towards your goals.</p>
          </div>
        </div>
      </div>

      {/* Error messages */}
      {(deleteMutation.isError || updateMutation.isError) && (
        <p role="alert" className="tasks-error-msg">
          {getErrorMessage(deleteMutation.error ?? updateMutation.error)}
        </p>
      )}
    </div>
  );
}
