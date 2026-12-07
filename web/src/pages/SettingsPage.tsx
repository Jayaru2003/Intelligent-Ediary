import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, LoaderCircle, Save } from "lucide-react";

import { updateProfile } from "../api/dashboard";
import { getErrorMessage } from "../api/client";
import { ErrorState, LoadingState, PageHeader, Panel, TextField } from "../components/Primitives";
import { recordKeys, useProfile } from "../hooks/useRecords";
import { useTheme } from "../hooks/useTheme";

export function SettingsPage() {
  const queryClient = useQueryClient();
  const profileQuery = useProfile();
  const { setTheme } = useTheme();

  const [displayName, setDisplayName] = useState("");
  const [planLabel, setPlanLabel] = useState("Personal Journal");
  const [selectedTheme, setSelectedTheme] = useState<"light" | "dark">("light");
  const [dailyReminder, setDailyReminder] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (profileQuery.data) {
      setDisplayName(profileQuery.data.display_name);
      setPlanLabel(profileQuery.data.plan_label);
      setSelectedTheme(profileQuery.data.theme);
      setDailyReminder(profileQuery.data.daily_reminder);
      setAiEnabled(profileQuery.data.ai_enabled);
    }
  }, [profileQuery.data]);

  const saveMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (updated) => {
      setTheme(updated.theme);
      setSavedNotice(true);
      void queryClient.invalidateQueries({ queryKey: recordKeys.profile });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
      window.setTimeout(() => setSavedNotice(false), 3000);
    },
  });

  if (profileQuery.isPending) return <LoadingState label="Loading your settings…" />;
  if (profileQuery.isError) {
    return (
      <ErrorState
        message={getErrorMessage(profileQuery.error)}
        onRetry={() => void profileQuery.refetch()}
      />
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await saveMutation.mutateAsync({
      display_name: displayName.trim() || "Friend",
      plan_label: planLabel.trim() || "Personal Journal",
      theme: selectedTheme,
      daily_reminder: dailyReminder,
      ai_enabled: aiEnabled,
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="PREFERENCES"
        title="Settings"
        description="Customize your profile name, journal appearance, and AI reflection preferences."
      />

      <Panel className="dash-card max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <TextField
            label="Display name"
            name="display_name"
            value={displayName}
            maxLength={100}
            required
            onChange={(e) => setDisplayName(e.target.value)}
          />

          <TextField
            label="Journal badge label"
            name="plan_label"
            value={planLabel}
            maxLength={50}
            onChange={(e) => setPlanLabel(e.target.value)}
          />

          <div>
            <p className="mb-2 text-sm font-semibold">Appearance</p>
            <div className="flex gap-3">
              {(["light", "dark"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setSelectedTheme(option);
                    setTheme(option);
                  }}
                  className={`dash-pill-link px-4 py-2.5 capitalize ${
                    selectedTheme === option ? "ring-2 ring-purple-500" : ""
                  }`}
                >
                  {option} mode
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-[var(--ed-border)] p-4">
            <span>
              <strong className="block text-sm">Daily reflection reminders</strong>
              <small className="text-xs text-muted">
                Show pending reminders in your notification bell.
              </small>
            </span>
            <input
              type="checkbox"
              checked={dailyReminder}
              onChange={(e) => setDailyReminder(e.target.checked)}
              className="h-5 w-5 accent-purple-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-[var(--ed-border)] p-4">
            <span>
              <strong className="block text-sm">AI insights & summaries</strong>
              <small className="text-xs text-muted">
                Analyze sentiment and generate weekly reflections.
              </small>
            </span>
            <input
              type="checkbox"
              checked={aiEnabled}
              onChange={(e) => setAiEnabled(e.target.checked)}
              className="h-5 w-5 accent-purple-600"
            />
          </label>

          {saveMutation.isError && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {getErrorMessage(saveMutation.error)}
            </p>
          )}

          {savedNotice && (
            <p role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <Check size={14} /> Settings saved!
            </p>
          )}

          <button type="submit" disabled={saveMutation.isPending} className="dash-summary-cta px-6">
            {saveMutation.isPending ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            <span>Save Settings</span>
          </button>
        </form>
      </Panel>
    </div>
  );
}
