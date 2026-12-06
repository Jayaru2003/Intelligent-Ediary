import { useState, type FormEvent } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";

import { getErrorMessage } from "../api/client";
import type { MoodCreate } from "../types";
import { Button, FieldError, Panel } from "./Primitives";

const options = [
  { score: 1, label: "Rough", face: "☁" },
  { score: 2, label: "Low", face: "◔" },
  { score: 3, label: "Okay", face: "◡" },
  { score: 4, label: "Good", face: "☺" },
  { score: 5, label: "Great", face: "✦" },
];

export function MoodForm({
  saving,
  onSave,
}: {
  saving?: boolean;
  onSave: (payload: MoodCreate) => Promise<void>;
}) {
  const [score, setScore] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (score === null) {
      setError("Choose the number that feels closest today.");
      return;
    }
    const selected = options.find((option) => option.score === score);
    if (!selected) return;
    setError("");
    try {
      await onSave({
        id: crypto.randomUUID(),
        score,
        mood: selected.label,
        note: note.trim() || null,
      });
      setScore(null);
      setNote("");
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <Panel>
      <div className="mb-5 flex items-start gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-terracotta-light/25 text-terracotta">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-xl text-ink">How are you feeling?</h2>
          <p className="mt-1 text-sm text-muted">No right answer. Just notice where you are.</p>
        </div>
      </div>
      <form onSubmit={submit}>
        <fieldset>
          <legend className="sr-only">Choose a mood score from 1 to 5</legend>
          <div className="grid grid-cols-5 gap-2">
            {options.map((option) => (
              <button
                key={option.score}
                type="button"
                aria-pressed={score === option.score}
                onClick={() => {
                  setScore(option.score);
                  setError("");
                }}
                className={`flex min-h-[86px] flex-col items-center justify-center gap-1 rounded-xl border text-center transition ${score === option.score ? "border-forest bg-sage text-forest ring-2 ring-forest/15" : "border-line bg-white text-muted hover:border-forest/40 hover:bg-sand"}`}
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  {option.face}
                </span>
                <span className="text-sm font-bold">{option.score}</span>
                <span className="hidden text-[10px] sm:block">{option.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label htmlFor="mood-note" className="mt-5 block text-sm font-semibold text-ink">
          A note <span className="font-normal text-muted">(optional)</span>
          <textarea
            id="mood-note"
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="What might be shaping your mood today?"
            className="mt-2 w-full resize-y rounded-xl border border-line bg-white px-3.5 py-3 text-sm leading-6 font-normal outline-none placeholder:text-muted/70 focus:border-forest focus:ring-4 focus:ring-forest/10"
          />
        </label>
        {error && <FieldError>{error}</FieldError>}
        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}Save today’s check-in
          </Button>
        </div>
      </form>
    </Panel>
  );
}
