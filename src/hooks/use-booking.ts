import { apiFetch } from "@/lib/http";
import {
  BookingPayload,
  BookingResponse,
  CreateBookingResponse,
  RescheduleBookingPayload,
  ActionBookingResponse,
  ActionBookingPayload,
} from "@/types/booking";
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export function useCreateBooking(
  options?: UseMutationOptions<CreateBookingResponse, Error, BookingPayload>
) {
  const queryClient = useQueryClient();

  return useMutation<CreateBookingResponse, Error, BookingPayload>({
    mutationFn: (payload) =>
      apiFetch<CreateBookingResponse, BookingPayload>("/api/booking", {
        method: "POST",
        body: payload,
      }),
    onSuccess: (data, variables, mutation, context) => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
      options?.onSuccess?.(data, variables, mutation, context);
    },
    onError: (error, variables, mutation, context) => {
      options?.onError?.(error, variables, mutation, context);
    },
  });
}

export function useFetchBooking(params?: {
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const search = new URLSearchParams();
  if (params?.status) search.set("status", params.status);
  if (params?.page) search.set("page", String(params.page));
  if (params?.pageSize) search.set("pageSize", String(params.pageSize));

  const qs = search.toString();
  const url = qs ? `/api/booking?${qs}` : `/api/dashboard/bookings`;

  return useQuery<BookingResponse, Error>({
    queryKey: ["booking", params],
    queryFn: () =>
      apiFetch<BookingResponse>(url, {
        method: "GET",
        token: localStorage.getItem("accessToken"),
      }),
  });
}

export function useRescheduleBooking(
  options?: UseMutationOptions<
    ActionBookingResponse,
    Error,
    RescheduleBookingPayload
  >
) {
  const queryClient = useQueryClient();

  return useMutation<ActionBookingResponse, Error, RescheduleBookingPayload>({
    mutationFn: (payload) =>
      apiFetch<
        ActionBookingResponse,
        Omit<RescheduleBookingPayload, "bookingId">
      >(`/api/booking/${payload.bookingId}/reschedule`, {
        method: "POST",
        body: {
          startTime: payload.startTime,
          endTime: payload.endTime,
        },
        token: localStorage.getItem("accessToken"),
      }),
    onSuccess: (data, variables, mutation, context) => {
      queryClient.invalidateQueries({ queryKey: ["booking"], exact: false });
      queryClient.invalidateQueries({ queryKey: ["schedule"], exact: false });
      options?.onSuccess?.(data, variables, mutation, context);
    },
    onError: (error, variables, mutation, context) => {
      options?.onError?.(error, variables, mutation, context);
    },
  });
}

export function useCancelBooking(
  options?: UseMutationOptions<
    ActionBookingResponse,
    Error,
    ActionBookingPayload
  >
) {
  const queryClient = useQueryClient();

  return useMutation<ActionBookingResponse, Error, ActionBookingPayload>({
    mutationFn: (payload) =>
      apiFetch<ActionBookingResponse, ActionBookingPayload>(
        `/api/booking/${payload.bookingId}/cancel`,
        {
          method: "POST",
          token: localStorage.getItem("accessToken"),
        }
      ),
    onSuccess: (data, variables, mutation, context) => {
      queryClient.invalidateQueries({ queryKey: ["booking"] });
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
      options?.onSuccess?.(data, variables, mutation, context);
    },
    onError: (error, variables, mutation, context) => {
      options?.onError?.(error, variables, mutation, context);
    },
  });
}

export function useConfirmBooking(
  options?: UseMutationOptions<
    ActionBookingResponse,
    Error,
    ActionBookingPayload
  >
) {
  const queryClient = useQueryClient();

  return useMutation<ActionBookingResponse, Error, ActionBookingPayload>({
    mutationFn: (payload) =>
      apiFetch<ActionBookingResponse, ActionBookingPayload>(
        `/api/booking/${payload.bookingId}/confirm`,
        {
          method: "POST",
          token: localStorage.getItem("accessToken"),
        }
      ),
    onSuccess: (data, variables, mutation, context) => {
      queryClient.invalidateQueries({ queryKey: ["booking"] });
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
      options?.onSuccess?.(data, variables, mutation, context);
    },
    onError: (error, variables, mutation, context) => {
      options?.onError?.(error, variables, mutation, context);
    },
  });
}
