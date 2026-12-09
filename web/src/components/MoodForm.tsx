import { useState, type FormEvent } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";

import { getErrorMessage } from "../api/client";
import type { MoodCreate } from "../types";
import { Button, FieldError } from "./Primitives";

const options = [
  { score: 4, label: "Happy", face: "😊" },
  { score: 4, label: "Calm", face: "😌" },
  { score: 5, label: "Excited", face: "🤩" },
  { score: 2, label: "Stressed", face: "😟" },
  { score: 1, label: "Sad", face: "😢" },
  { score: 1, label: "Angry", face: "😠" },
];

export function MoodForm({
  saving,
  onSave,
}: {
  saving?: boolean;
  onSave: (payload: MoodCreate) => Promise<void>;
}) {
  const [score, setScore] = useState<number | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (score === null) {
      setError("Choose the number that feels closest today.");
      return;
    }
    const selected = options.find((option) => option.label === selectedMood);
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
      setSelectedMood(null);
      setNote("");
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <div className="mood-form-inner">
      <div className="mood-form-intro">
        <div className="mood-form-icon">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3>Choose the feeling closest to today</h3>
          <p>There’s no wrong answer. Check in with yourself.</p>
        </div>
      </div>
      <form onSubmit={submit}>
        <fieldset>
          <legend className="sr-only">Choose your mood</legend>
          <div className="mood-choice-grid">
            {options.map((option) => (
              <button
                key={option.score}
                type="button"
                aria-pressed={score === option.score}
                onClick={() => {
                  setScore(option.score);
                  setSelectedMood(option.label);
                  setError("");
                }}
                className={`mood-choice ${selectedMood === option.label ? "selected" : ""}`}
              >
                <span aria-hidden="true" className="mood-choice-emoji">
                  {option.face}
                </span>
                <span className="mood-choice-label">{option.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label htmlFor="mood-note" className="mood-note-label">
          Add a note <span>(optional)</span>
          <textarea
            id="mood-note"
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="What might be shaping your mood today?"
            className="mood-note-input"
          />
        </label>
        {error && <FieldError>{error}</FieldError>}
        <div className="mood-form-actions">
          <Button type="submit" disabled={saving}>
            {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}Save mood check-in
          </Button>
        </div>
      </form>
    </div>
  );
}
