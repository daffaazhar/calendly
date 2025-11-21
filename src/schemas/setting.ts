import { z } from "zod";
import { dayKeys } from "@/const/day";

const dayKeyEnum = z.enum(dayKeys);

export const singleDaySchema = z.object({
  enabled: z.boolean(),
  start: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Invalid time format, expected HH:mm"),
  end: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format, expected HH:mm"),
});

export const workingHoursSchema = z.record(dayKeyEnum, singleDaySchema);

export const settingSchema = z.object({
  meetingDurationMinutes: z
    .number("Meeting duration is required")
    .int()
    .positive("Durasi harus lebih dari 0"),
  bufferBeforeMinutes: z
    .number("Buffer Before is required")
    .int()
    .min(0, "Buffer can't be negative"),
  bufferAfterMinutes: z
    .number("Buffer After is required")
    .int()
    .min(0, "Buffer can't be negative"),
  minNoticeMinutes: z
    .number("Minimum Notice is required")
    .int()
    .min(0, "Minimum notice can't be negative"),
  workingHours: workingHoursSchema,
});
