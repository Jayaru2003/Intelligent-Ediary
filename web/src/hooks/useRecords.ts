import { useQuery } from "@tanstack/react-query";

import { getEntries } from "../api/entries";
import { getMoods } from "../api/moods";
import { getTasks } from "../api/tasks";

export const recordKeys = {
  entries: ["entries"] as const,
  tasks: ["tasks"] as const,
  moods: ["moods"] as const,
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
