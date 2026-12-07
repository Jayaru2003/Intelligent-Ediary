import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, CheckSquare2, Clock3, FilePlus2, Pencil, Trash2 } from "lucide-react";

import { createTask, deleteTask, updateTask } from "../api/tasks";
import { getErrorMessage } from "../api/client";
import { TaskForm } from "../components/TaskForm";
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Panel,
} from "../components/Primitives";
import { useTasks, recordKeys } from "../hooks/useRecords";
import type { DiaryTask, TaskCreate, TaskUpdate } from "../types";
import { formatDate, relativeDate } from "../utils/dates";

export function TasksPage() {
  const queryClient = useQueryClient();
  const tasksQuery = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DiaryTask | null>(null);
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

  const tasks = useMemo(
    () =>
      [...(tasksQuery.data ?? [])].sort((a, b) => {
        if (a.done !== b.done) return Number(a.done) - Number(b.done);
        if (!a.due_at) return b.due_at ? 1 : Date.parse(b.created_at) - Date.parse(a.created_at);
        if (!b.due_at) return -1;
        return Date.parse(a.due_at) - Date.parse(b.due_at);
      }),
    [tasksQuery.data],
  );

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
    if (window.confirm(`Delete “${task.title}”? You can’t undo this action.`))
      await deleteMutation.mutateAsync(task.id);
  }

  if (tasksQuery.isPending) return <LoadingState label="Gathering your to-dos…" />;
  if (tasksQuery.isError)
    return (
      <ErrorState
        message={getErrorMessage(tasksQuery.error)}
        onRetry={() => void tasksQuery.refetch()}
      />
    );

  const openCount = tasks.filter((task) => !task.done).length;

  return (
    <>
      <PageHeader
        eyebrow="One thing at a time"
        title="Things to do"
        description={`${openCount} ${openCount === 1 ? "task" : "tasks"} still open. Make room for what matters.`}
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setShowForm((visible) => !visible);
            }}
          >
            <FilePlus2 className="h-4 w-4" /> Add task
          </Button>
        }
      />
      {showForm && (
        <Panel className="mb-6">
          <h2 className="mb-5 font-display text-2xl text-ink">
            {editing ? "Edit task" : "A new intention"}
          </h2>
          <TaskForm
            task={editing ?? undefined}
            saving={createMutation.isPending || updateMutation.isPending}
            onSave={saveTask}
            onCancel={closeForm}
          />
        </Panel>
      )}
      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare2 className="h-5 w-5" />}
          title="A clear page"
          description="Add a task when something needs a little space in your day."
          action={<Button onClick={() => setShowForm(true)}>Add your first task</Button>}
        />
      ) : (
        <div className="space-y-3">
          <Panel className="mb-5 flex items-center justify-between bg-sage/60">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-forest uppercase">Your list</p>
              <p className="mt-1 font-display text-xl text-ink">Small steps count.</p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl text-forest">{openCount}</p>
              <p className="text-xs text-muted">to go</p>
            </div>
          </Panel>
          {tasks.map((task) => (
            <Panel key={task.id} className={`group p-4 sm:p-5 ${task.done ? "bg-white/65" : ""}`}>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => void toggleTask(task)}
                  disabled={updateMutation.isPending}
                  aria-label={
                    task.done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`
                  }
                  aria-pressed={task.done}
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition ${task.done ? "border-forest bg-forest text-white" : "border-line bg-white text-transparent hover:border-forest hover:text-forest/40"}`}
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  className="min-w-0 flex-1 text-left"
                  onClick={() => {
                    setEditing(task);
                    setShowForm(true);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <span
                    className={`block truncate font-semibold ${task.done ? "text-muted line-through" : "text-ink"}`}
                  >
                    {task.title}
                  </span>
                  {task.description && (
                    <span className="mt-1 block truncate text-sm text-muted">
                      {task.description}
                    </span>
                  )}
                  {task.due_at && (
                    <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
                      <Clock3 className="h-3.5 w-3.5" />
                      Due {relativeDate(task.due_at)} ·{" "}
                      {formatDate(task.due_at, {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </button>
                <div className="flex gap-1 sm:opacity-65 sm:group-hover:opacity-100">
                  <Button
                    variant="quiet"
                    className="min-h-9 px-3"
                    aria-label={`Edit ${task.title}`}
                    onClick={() => {
                      setEditing(task);
                      setShowForm(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="danger"
                    className="min-h-9 px-3"
                    aria-label={`Delete ${task.title}`}
                    disabled={deleteMutation.isPending}
                    onClick={() => void removeTask(task)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
      {(deleteMutation.isError || updateMutation.isError) && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {getErrorMessage(deleteMutation.error ?? updateMutation.error)}
        </p>
      )}
    </>
  );
}
