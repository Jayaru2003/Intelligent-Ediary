import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BookOpen, CalendarDays, Clock3, FilePlus2, Pencil, Search, Trash2 } from "lucide-react";

import { deleteEntry, createEntry, updateEntry } from "../api/entries";
import { getErrorMessage } from "../api/client";
import { EntryForm } from "../components/EntryForm";
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Panel,
} from "../components/Primitives";
import { useEntries, recordKeys } from "../hooks/useRecords";
import type { DiaryEntry, EntryCreate, EntryUpdate } from "../types";
import { formatDate, localDateKey } from "../utils/dates";

export function DiaryPage() {
  const queryClient = useQueryClient();
  const entriesQuery = useEntries();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DiaryEntry | null>(null);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const createMutation = useMutation({
    mutationFn: createEntry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recordKeys.entries }),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EntryUpdate }) => updateEntry(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recordKeys.entries }),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteEntry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recordKeys.entries }),
  });

  const entries = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return [...(entriesQuery.data ?? [])]
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .filter(
        (entry) =>
          !normalizedSearch ||
          `${entry.title} ${entry.content}`.toLocaleLowerCase().includes(normalizedSearch),
      )
      .filter((entry) => !dateFilter || localDateKey(entry.created_at) === dateFilter);
  }, [entriesQuery.data, search, dateFilter]);

  function closeForm() {
    setShowForm(false);
    setEditing(null);
  }

  async function saveEntry(payload: EntryCreate | EntryUpdate) {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, payload: payload as EntryUpdate });
    } else {
      await createMutation.mutateAsync(payload as EntryCreate);
    }
    closeForm();
  }

  async function removeEntry(entry: DiaryEntry) {
    if (window.confirm("Delete this diary entry? You can’t undo this action."))
      await deleteMutation.mutateAsync(entry.id);
  }

  if (entriesQuery.isPending) return <LoadingState label="Opening your diary…" />;
  if (entriesQuery.isError)
    return (
      <ErrorState
        message={getErrorMessage(entriesQuery.error)}
        onRetry={() => void entriesQuery.refetch()}
      />
    );

  return (
    <>
      <PageHeader
        eyebrow="A place for your thoughts"
        title="Your diary"
        description="Write it down, come back to it, and notice what matters."
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setShowForm((visible) => !visible);
            }}
          >
            <FilePlus2 className="h-4 w-4" /> New entry
          </Button>
        }
      />
      {showForm && (
        <Panel className="mb-6">
          <h2 className="mb-5 font-display text-2xl text-ink">
            {editing ? "Edit entry" : "A new page"}
          </h2>
          <EntryForm
            entry={editing ?? undefined}
            saving={createMutation.isPending || updateMutation.isPending}
            onSave={saveEntry}
            onCancel={closeForm}
          />
        </Panel>
      )}
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]">
        <label className="relative block" htmlFor="diary-search">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="diary-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your entries…"
            className="h-11 w-full rounded-xl border border-line bg-white pr-4 pl-10 text-sm outline-none focus:border-forest focus:ring-4 focus:ring-forest/10"
          />
        </label>
        <label className="relative block" htmlFor="diary-date">
          <CalendarDays className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="diary-date"
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-white pr-3 pl-10 text-sm text-muted outline-none focus:border-forest focus:ring-4 focus:ring-forest/10"
          />
        </label>
      </div>
      {entries.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title={search || dateFilter ? "No entries found" : "Your first page is waiting"}
          description={
            search || dateFilter
              ? "Try another search or date, or clear the filters."
              : "A few honest words are enough. Start with what’s on your mind today."
          }
          action={
            !search && !dateFilter ? (
              <Button onClick={() => setShowForm(true)}>Write your first entry</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="px-1 text-xs font-semibold tracking-wide text-muted">
            {entries.length} {entries.length === 1 ? "entry" : "entries"}
          </p>
          {entries.map((entry) => (
            <Panel key={entry.id} className="group transition hover:border-forest/25">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <button
                  className="min-w-0 flex-1 text-left"
                  onClick={() => {
                    setEditing(entry);
                    setShowForm(true);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDate(entry.created_at)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="h-3.5 w-3.5" />
                      {new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(
                        new Date(entry.created_at),
                      )}
                    </span>
                  </div>
                  <h2 className="mt-3 truncate font-display text-xl text-ink">
                    {entry.title || "Untitled entry"}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{entry.content}</p>
                </button>
                <div className="flex shrink-0 gap-2 sm:opacity-70 sm:transition group-hover:opacity-100">
                  <Button
                    aria-label={`Edit ${entry.title || "entry"}`}
                    variant="quiet"
                    className="min-h-9 px-3"
                    onClick={() => {
                      setEditing(entry);
                      setShowForm(true);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    aria-label={`Delete ${entry.title || "entry"}`}
                    variant="danger"
                    className="min-h-9 px-3"
                    onClick={() => void removeEntry(entry)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
      {deleteMutation.isError && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {getErrorMessage(deleteMutation.error)}
        </p>
      )}
    </>
  );
}
