import { useQuery } from "@tanstack/react-query";
import { OrganizerScheduleResponse } from "@/types/schedule";
import { apiFetch } from "@/lib/http";

export function useSchedule(slug?: string) {
  return useQuery<OrganizerScheduleResponse, Error>({
    queryKey: ["schedule", slug],
    enabled: !!slug,
    queryFn: () =>
      apiFetch<OrganizerScheduleResponse>(
        `/api/schedule/${encodeURIComponent(slug as string)}`,
        { method: "GET" }
      ),
  });
}
