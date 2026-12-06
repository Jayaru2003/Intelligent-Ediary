import { useState, type FormEvent } from "react";
import { LoaderCircle, Save, X } from "lucide-react";

import { getErrorMessage } from "../api/client";
import type { DiaryTask, TaskCreate, TaskUpdate } from "../types";
import { Button, FieldError, TextField } from "./Primitives";

function toLocalInput(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function TaskForm({
  task,
  saving,
  onSave,
  onCancel,
}: {
  task?: DiaryTask;
  saving?: boolean;
  onSave: (payload: TaskCreate | TaskUpdate) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueAt, setDueAt] = useState(toLocalInput(task?.due_at));
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Give this task a short name.");
      return;
    }
    const fields = {
      title: title.trim(),
      description: description.trim() || null,
      due_at: dueAt ? new Date(dueAt).toISOString() : null,
    };
    setError("");
    try {
      if (task) await onSave(fields);
      else await onSave({ ...fields, id: crypto.randomUUID(), done: false });
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <TextField
        label="Task"
        name="task-title"
        maxLength={200}
        required
        placeholder="What would you like to get done?"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <label className="block text-sm font-semibold text-ink" htmlFor="task-description">
        Notes <span className="font-normal text-muted">(optional)</span>
        <textarea
          id="task-description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="mt-2 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-forest focus:ring-4 focus:ring-forest/10"
        />
      </label>
      <TextField
        label="Due date (optional)"
        name="task-due"
        type="datetime-local"
        value={dueAt}
        onChange={(event) => setDueAt(event.target.value)}
      />
      {error && <FieldError>{error}</FieldError>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="quiet" onClick={onCancel}>
          <X className="h-4 w-4" /> Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {task ? "Save changes" : "Add task"}
        </Button>
      </div>
    </form>
  );
}
