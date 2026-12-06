export interface User {
  id: string;
  email: string;
}

export interface AuthToken {
  access_token: string;
  token_type: "bearer";
  user: User;
}

export interface DiaryEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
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
}

export interface EntryUpdate {
  title?: string;
  content?: string;
}

export interface DiaryTask {
  id: string;
  user_id: string;
  title: string;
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
  description: string | null;
  done: boolean;
  due_at: string | null;
}

export interface TaskUpdate {
  title?: string;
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
}
