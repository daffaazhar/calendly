import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/http";
import {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
} from "@/types/auth";

export function useRegister(
  options?: UseMutationOptions<RegisterResponse, Error, RegisterPayload>
) {
  return useMutation<RegisterResponse, Error, RegisterPayload>({
    mutationFn: (payload) =>
      apiFetch<RegisterResponse, RegisterPayload>("/api/auth/register", {
        method: "POST",
        body: payload,
      }),
    ...options,
  });
}

export function useLogin(
  options?: UseMutationOptions<LoginResponse, Error, LoginPayload>
) {
  return useMutation<LoginResponse, Error, LoginPayload>({
    mutationFn: (payload) =>
      apiFetch<LoginResponse, LoginPayload>("/api/auth/login", {
        method: "POST",
        body: payload,
      }),
    ...options,
  });
}
