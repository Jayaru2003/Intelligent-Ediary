import { api } from "./client";
import type {
  AssistantChatResponse,
  DashboardSummary,
  InsightsOverview,
  NotificationItem,
  Profile,
  ProfileUpdate,
  SearchResponse,
  StoredInsight,
} from "../types";

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const response = await api.get<DashboardSummary>("/dashboard/summary");
  return response.data;
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const response = await api.get<NotificationItem[]>("/dashboard/notifications");
  return response.data;
}

export async function getProfile(): Promise<Profile> {
  const response = await api.get<Profile>("/profile");
  return response.data;
}

export async function updateProfile(payload: ProfileUpdate): Promise<Profile> {
  const response = await api.put<Profile>("/profile", payload);
  return response.data;
}

export async function getInsightsOverview(): Promise<InsightsOverview> {
  const response = await api.get<InsightsOverview>("/ai/insights");
  return response.data;
}

export async function refreshInsight(): Promise<StoredInsight> {
  const response = await api.post<StoredInsight>("/ai/insights/refresh");
  return response.data;
}

export async function sendAssistantMessage(message: string): Promise<AssistantChatResponse> {
  const response = await api.post<AssistantChatResponse>("/ai/assistant", { message });
  return response.data;
}

export async function searchAll(query: string): Promise<SearchResponse> {
  const response = await api.get<SearchResponse>("/search", { params: { q: query } });
  return response.data;
}
