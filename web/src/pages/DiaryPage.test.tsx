import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as dashboardApi from "../api/dashboard";
import * as entriesApi from "../api/entries";
import * as moodsApi from "../api/moods";
import { DiaryPage } from "./DiaryPage";

describe("DiaryPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal("crypto", { randomUUID: () => "11111111-2222-4333-8444-555555555555" });
  });

  it("renders Create Diary Entry studio with aside widgets and submits new entry", async () => {
    vi.spyOn(entriesApi, "getEntries").mockResolvedValue([
      {
        id: "entry-1",
        user_id: "user-1",
        title: "Morning Walk",
        content: "Fresh air and quiet thoughts.",
        content_html: null,
        mood: "Calm",
        tags: ["wellness"],
        photo_data: null,
        is_private: true,
        is_draft: false,
        sentiment_label: "Calm",
        sentiment_score: 0.78,
        created_at: "2026-12-06T08:00:00Z",
        updated_at: "2026-12-06T08:00:00Z",
        version: 1,
        is_deleted: false,
      },
    ]);

    vi.spyOn(moodsApi, "getMoods").mockResolvedValue([
      {
        id: "mood-1",
        user_id: "user-1",
        mood: "Happy",
        score: 4,
        note: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        version: 1,
        is_deleted: false,
      },
    ]);

    vi.spyOn(dashboardApi, "getDashboardSummary").mockResolvedValue({
      display_name: "Sarah Ahmed",
      total_entries: 1,
      entries_this_week: 1,
      writing_streak_days: 7,
      streak_delta: 1,
      current_mood: {
        mood: "Happy",
        score: 4,
        note: null,
        created_at: new Date().toISOString(),
      },
      tasks_pending: 0,
      tasks_due_today: 0,
      tasks_completed: 1,
      mood_week: [],
      ai_insight: {
        headline: "You've had a productive and positive week!",
        tip: "Keep going!",
        mood_change_percent: 15,
      },
      weekly_summary: {
        narrative: "Great week.",
        top_themes: ["wellness"],
        dominant_sentiment: "Calm",
        entries_count: 1,
        checkins_count: 1,
        completed_tasks_count: 1,
      },
      notifications: [],
    });

    const createEntrySpy = vi.spyOn(entriesApi, "createEntry").mockResolvedValue({
      id: "11111111-2222-4333-8444-555555555555",
      user_id: "user-1",
      title: "A Productive and Happy Day",
      content: "Attended an interesting lecture.",
      content_html: "<p>Attended an interesting lecture.</p>",
      mood: "Happy",
      tags: ["study"],
      photo_data: null,
      is_private: true,
      is_draft: false,
      sentiment_label: "Happy",
      sentiment_score: 0.85,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      version: 1,
      is_deleted: false,
    });

    const createMoodSpy = vi.spyOn(moodsApi, "createMood").mockResolvedValue({
      id: "11111111-2222-4333-8444-555555555555",
      user_id: "user-1",
      mood: "Happy",
      score: 4,
      note: "From diary: A Productive and Happy Day",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      version: 1,
      is_deleted: false,
    });

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <DiaryPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Create Diary Entry")).toBeInTheDocument();
    expect(screen.getByText("Your Mood Today")).toBeInTheDocument();
    expect(screen.getByText("Weekly Mood Trend")).toBeInTheDocument();
    expect(screen.getByText("AI Insight")).toBeInTheDocument();
    expect(screen.getByText("Writing Streak")).toBeInTheDocument();
    expect(screen.getByText("Morning Walk")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Title"), "A Productive and Happy Day");
    const editor = screen.getByRole("textbox", { name: "Your Entry" });
    fireEvent.input(editor, { target: { textContent: "Attended an interesting lecture." } });
    await user.click(screen.getByRole("button", { name: /Happy/i }));
    await user.click(screen.getByRole("button", { name: /Save Entry/i }));

    await waitFor(() => expect(createEntrySpy).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(createMoodSpy).toHaveBeenCalledTimes(1));
  });
});
