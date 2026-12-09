import { useQuery } from "@tanstack/react-query";

import { getDashboardSummary, getInsightsOverview, getProfile } from "../api/dashboard";
import { getEntries } from "../api/entries";
import { getMoods } from "../api/moods";
import { getTasks } from "../api/tasks";

export const recordKeys = {
  entries: ["entries"] as const,
  tasks: ["tasks"] as const,
  moods: ["moods"] as const,
  dashboard: ["dashboard"] as const,
  profile: ["profile"] as const,
  insights: ["insights"] as const,
};

export function useEntries() {
  return useQuery({ queryKey: recordKeys.entries, queryFn: getEntries });
}

export function useTasks() {
  return useQuery({ queryKey: recordKeys.tasks, queryFn: getTasks });
}

export function useMoods() {
  return useQuery({ queryKey: recordKeys.moods, queryFn: getMoods });
}

export function useDashboardSummary() {
  return useQuery({ queryKey: recordKeys.dashboard, queryFn: getDashboardSummary });
}

export function useProfile(enabled = true) {
  return useQuery({ queryKey: recordKeys.profile, queryFn: getProfile, enabled });
}

export function useInsightsOverview() {
  return useQuery({ queryKey: recordKeys.insights, queryFn: getInsightsOverview });
}
