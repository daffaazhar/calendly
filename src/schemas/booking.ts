import { z } from "zod";

const bookingStatusEnum = z.enum([
  "PENDING",
  "CONFIRMED",
  "FINISHED",
  "CANCELLED",
]);

export const querySchema = z.object({
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
  status: bookingStatusEnum.optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
});

export const bookingSchema = z.object({
  organizerSlug: z.string().min(1),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  name: z.string().min(1, "Name is required"),
  email: z.email("Email is required"),
});

export const rescheduleSchema = z.object({
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
});
