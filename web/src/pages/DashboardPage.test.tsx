import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import * as dashboardApi from "../api/dashboard";
import * as entriesApi from "../api/entries";
import * as tasksApi from "../api/tasks";
import { DashboardPage } from "./DashboardPage";

describe("DashboardPage", () => {
  it("renders dashboard stats, mood chart, AI insights, tasks, entries, and toggles task completion", async () => {
    vi.spyOn(dashboardApi, "getDashboardSummary").mockResolvedValue({
      display_name: "Sarah Ahmed",
      total_entries: 12,
      entries_this_week: 2,
      writing_streak_days: 7,
      streak_delta: 1,
      current_mood: {
        mood: "Happy",
        score: 4,
        note: "Peaceful day",
        created_at: "2026-12-07T08:00:00Z",
      },
      tasks_pending: 5,
      tasks_due_today: 2,
      tasks_completed: 3,
      mood_week: [
        { day: "Mon", date: "2026-12-01", score: 3, mood: "Okay", note: null },
        { day: "Tue", date: "2026-12-02", score: 4, mood: "Happy", note: null },
        { day: "Wed", date: "2026-12-03", score: 3, mood: "Okay", note: null },
        { day: "Thu", date: "2026-12-04", score: 2, mood: "Low", note: null },
        { day: "Fri", date: "2026-12-05", score: 4, mood: "Happy", note: null },
        { day: "Sat", date: "2026-12-06", score: 4, mood: "Happy", note: null },
        { day: "Sun", date: "2026-12-07", score: 5, mood: "Excited", note: null },
      ],
      ai_insight: {
        headline: "You seem happier this week! Your mood has improved by 20% compared to last week.",
        tip: "Tip: Keep doing activities that make you happy!",
        mood_change_percent: 20,
      },
      weekly_summary: {
        narrative: "This week, you were mainly focused on studying and personal growth.",
        top_themes: ["studying", "personal growth"],
        dominant_sentiment: "Happy",
        entries_count: 2,
        checkins_count: 7,
        completed_tasks_count: 3,
      },
      notifications: [],
    });

    vi.spyOn(entriesApi, "getEntries").mockResolvedValue([
      {
        id: "entry-1",
        user_id: "user-1",
        title: "A Peaceful Evening",
        content: "Today was such a peaceful day. I feel grateful for my friends and family.",
        content_html: null,
        mood: "Happy",
        tags: ["family"],
        photo_data: null,
        is_private: true,
        is_draft: false,
        sentiment_label: "Happy",
        sentiment_score: 0.85,
        created_at: "2026-12-06T18:00:00Z",
        updated_at: "2026-12-06T18:00:00Z",
        version: 1,
        is_deleted: false,
      },
    ]);

    vi.spyOn(tasksApi, "getTasks").mockResolvedValue([
      {
        id: "task-1",
        user_id: "user-1",
        title: "Complete project report",
        description: null,
        done: false,
        due_at: "2026-12-07T15:00:00Z",
        created_at: "2026-12-07T08:00:00Z",
        updated_at: "2026-12-07T08:00:00Z",
        version: 1,
        is_deleted: false,
      },
    ]);

    const updateTaskSpy = vi.spyOn(tasksApi, "updateTask").mockResolvedValue({
      id: "task-1",
      user_id: "user-1",
      title: "Complete project report",
      description: null,
      done: true,
      due_at: "2026-12-07T15:00:00Z",
      created_at: "2026-12-07T08:00:00Z",
      updated_at: "2026-12-07T09:00:00Z",
      version: 2,
      is_deleted: false,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/Welcome back, Sarah!/i)).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("7 Days")).toBeInTheDocument();
    expect(screen.getByText("Your Mood This Week")).toBeInTheDocument();
    expect(screen.getByText(/You seem happier this week!/i)).toBeInTheDocument();
    expect(screen.getByText("A Peaceful Evening")).toBeInTheDocument();
    expect(screen.getByText("Your Weekly Summary")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Mark Complete project report complete" }));
    await waitFor(() => expect(updateTaskSpy).toHaveBeenCalledWith("task-1", { done: true }));
  });
});
