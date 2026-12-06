import { api } from "./client";
import type { DiaryEntry, EntryCreate, EntryUpdate } from "../types";

export async function getEntries(): Promise<DiaryEntry[]> {
  const response = await api.get<DiaryEntry[]>("/entries");
  return response.data;
}

export async function createEntry(payload: EntryCreate): Promise<DiaryEntry> {
  const response = await api.post<DiaryEntry>("/entries", payload);
  return response.data;
}

export async function updateEntry(id: string, payload: EntryUpdate): Promise<DiaryEntry> {
  const response = await api.put<DiaryEntry>(`/entries/${id}`, payload);
  return response.data;
}

export async function deleteEntry(id: string): Promise<void> {
  await api.delete(`/entries/${id}`);
}
