import { api } from "./client";
import type { MoodCreate, MoodRecord, MoodUpdate } from "../types";

export async function getMoods(): Promise<MoodRecord[]> {
  const response = await api.get<MoodRecord[]>("/moods");
  return response.data;
}

export async function createMood(payload: MoodCreate): Promise<MoodRecord> {
  const response = await api.post<MoodRecord>("/moods", payload);
  return response.data;
}

export async function updateMood(id: string, payload: MoodUpdate): Promise<MoodRecord> {
  const response = await api.put<MoodRecord>(`/moods/${id}`, payload);
  return response.data;
}

export async function deleteMood(id: string): Promise<void> {
  await api.delete(`/moods/${id}`);
}
