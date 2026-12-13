export interface User {
  id: string;
  email: string;
}

export interface AuthToken {
  access_token: string;
  token_type: "bearer";
  user: User;
}

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  plan_label: string;
  theme: "light" | "dark";
  daily_reminder: boolean;
  ai_enabled: boolean;
}

export interface ProfileUpdate {
  display_name?: string;
  plan_label?: string;
  theme?: "light" | "dark";
  daily_reminder?: boolean;
  ai_enabled?: boolean;
}

export interface DiaryEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
  content_html: string | null;
  mood: string | null;
  tags: string[];
  photo_data: string | null;
  is_private: boolean;
  is_draft: boolean;
  sentiment_label: string | null;
  sentiment_score: number | null;
  created_at: string;
  updated_at: string;
  version: number;
  is_deleted: boolean;
}

export interface EntryCreate {
  id: string;
  title: string;
  content: string;
  content_html?: string | null;
  mood?: string | null;
  tags?: string[];
  photo_data?: string | null;
  is_private?: boolean;
  is_draft?: boolean;
}

export interface EntryUpdate {
  title?: string;
  content?: string;
  content_html?: string | null;
  mood?: string | null;
  tags?: string[];
  photo_data?: string | null;
  is_private?: boolean;
  is_draft?: boolean;
}

export interface DiaryTask {
  id: string;
  user_id: string;
  title: string;
  kind?: "task" | "event";
  description: string | null;
  done: boolean;
  due_at: string | null;
  created_at: string;
  updated_at: string;
  version: number;
  is_deleted: boolean;
}

export interface TaskCreate {
  id: string;
  title: string;
  kind?: "task" | "event";
  description: string | null;
  done: boolean;
  due_at: string | null;
}

export interface TaskUpdate {
  title?: string;
  kind?: "task" | "event";
  description?: string | null;
  done?: boolean;
  due_at?: string | null;
}

export interface MoodRecord {
  id: string;
  user_id: string;
  mood: string | null;
  score: number;
  note: string | null;
  created_at: string;
  updated_at: string;
  version: number;
  is_deleted: boolean;
}

export interface MoodCreate {
  id: string;
  mood: string;
  score: number;
  note: string | null;
}

export interface MoodUpdate {
  mood?: string | null;
  score?: number;
  note?: string | null;
}

export interface Credentials {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface MoodDayPoint {
  day: string;
  date: string;
  score: number | null;
  mood: string | null;
  note: string | null;
}

export interface CurrentMoodSummary {
  mood: string;
  score: number;
  note: string | null;
  created_at: string;
}

export interface AIInsightSummary {
  headline: string;
  tip: string;
  mood_change_percent: number | null;
}

export interface WeeklySummary {
  narrative: string;
  top_themes: string[];
  dominant_sentiment: string;
  entries_count: number;
  checkins_count: number;
  completed_tasks_count: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  kind: "task" | "streak" | "insight";
  created_at: string;
}

export interface DashboardSummary {
  display_name: string;
  total_entries: number;
  entries_this_week: number;
  writing_streak_days: number;
  streak_delta: number;
  current_mood: CurrentMoodSummary | null;
  tasks_pending: number;
  tasks_due_today: number;
  tasks_completed: number;
  mood_week: MoodDayPoint[];
  ai_insight: AIInsightSummary;
  weekly_summary: WeeklySummary;
  notifications: NotificationItem[];
}

export interface StoredInsight {
  id: string;
  kind: string;
  period: string;
  content: string;
  created_at: string;
}

export interface InsightsOverview {
  summary: WeeklySummary;
  ai_insight: AIInsightSummary;
  mood_distribution: Record<number, number>;
  sentiment_counts: Record<string, number>;
  history: StoredInsight[];
}

export interface AssistantSourceRef {
  kind: "entry" | "task" | "mood";
  id: string;
  title: string;
  snippet: string;
}

export interface AssistantChatResponse {
  reply: string;
  suggestions: string[];
  sources: AssistantSourceRef[];
}

export interface SearchResultItem {
  kind: "entry" | "task" | "mood" | "insight";
  id: string;
  title: string;
  snippet: string;
  route: string;
  created_at: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResultItem[];
}
