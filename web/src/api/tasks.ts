import { api } from "./client";
import type { DiaryTask, TaskCreate, TaskUpdate } from "../types";

export async function getTasks(): Promise<DiaryTask[]> {
  const response = await api.get<DiaryTask[]>("/tasks");
  return response.data;
}

export async function createTask(payload: TaskCreate): Promise<DiaryTask> {
  const response = await api.post<DiaryTask>("/tasks", payload);
  return response.data;
}

export async function updateTask(id: string, payload: TaskUpdate): Promise<DiaryTask> {
  const response = await api.put<DiaryTask>(`/tasks/${id}`, payload);
  return response.data;
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}
