import {
  useMutation,
  UseMutationOptions,
  useQuery,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/http";
import { SettingPayload, SettingResponse } from "@/types/setting";

export function useFetchSetting() {
  return useQuery<SettingResponse>({
    queryKey: ["setting"],
    queryFn: () =>
      apiFetch<SettingResponse>("/api/setting", {
        method: "GET",
        token: localStorage.getItem("accessToken"),
      }),
  });
}

export function useUpdateSetting(
  options?: UseMutationOptions<SettingResponse, Error, SettingPayload>
) {
  return useMutation<SettingResponse, Error, SettingPayload>({
    mutationFn: (payload) =>
      apiFetch<SettingResponse, SettingPayload>("/api/setting", {
        method: "PUT",
        body: payload,
        token: localStorage.getItem("accessToken"),
      }),
    ...options,
  });
}
