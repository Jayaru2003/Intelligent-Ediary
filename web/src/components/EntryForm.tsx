import { useState, type FormEvent } from "react";
import { LoaderCircle, Save, X } from "lucide-react";

import { getErrorMessage } from "../api/client";
import type { DiaryEntry, EntryCreate, EntryUpdate } from "../types";
import { Button, FieldError, TextField } from "./Primitives";

export function EntryForm({
  entry,
  saving,
  onSave,
  onCancel,
}: {
  entry?: DiaryEntry;
  saving?: boolean;
  onSave: (payload: EntryCreate | EntryUpdate) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(entry?.title ?? "");
  const [content, setContent] = useState(entry?.content ?? "");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim()) {
      setError("Add a few words before saving your entry.");
      return;
    }
    setError("");
    const fields = { title: title.trim(), content: content.trim() };
    try {
      if (entry) await onSave(fields);
      else await onSave({ ...fields, id: crypto.randomUUID() });
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextField
        label="Title (optional)"
        name="entry-title"
        placeholder="A thought to remember"
        maxLength={200}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <label className="block text-sm font-semibold text-ink" htmlFor="entry-content">
        What’s on your mind?
        <textarea
          id="entry-content"
          name="content"
          rows={7}
          required
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Start anywhere. This space is yours."
          className="mt-2 w-full resize-y rounded-xl border border-line bg-white px-3.5 py-3 text-sm leading-6 font-normal text-ink outline-none transition placeholder:text-muted/70 focus:border-forest focus:ring-4 focus:ring-forest/10"
        />
      </label>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="quiet" onClick={onCancel}>
          <X className="h-4 w-4" /> Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {entry ? "Save changes" : "Save entry"}
        </Button>
      </div>
    </form>
  );
}
