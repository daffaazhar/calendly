import { z } from "zod";
import { Organizer } from "./organizer";
import { loginSchema, registerSchema } from "@/schemas/auth";
import { Response } from "@/lib/http";

export type LoginPayload = z.infer<typeof loginSchema>;

export type LoginResponse = Response & {
  message: string;
  organizer: Organizer;
  accessToken: string;
};

export type RegisterPayload = z.infer<typeof registerSchema>;

export type RegisterResponse = Response & {
  message: string;
  organizer: Organizer;
};
