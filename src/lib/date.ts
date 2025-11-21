import { dayKeys } from "@/const/day";
import { toZonedTime } from "date-fns-tz";

export const BROWSER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

export type DayKey = (typeof dayKeys)[number];

export function getDayKeyFromDate(date: Date): DayKey {
  const idx = date.getUTCDay();
  return dayKeys[idx];
}

export function toDateStringUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function rangesOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
) {
  return aStart < bEnd && aEnd > bStart;
}

export function localTimeToUtcHourMinute(
  localHHmm: string,
  timeZone: string
): { hour: number; minute: number } {
  const [h, m] = localHHmm.split(":").map(Number);

  const localDate = new Date();
  localDate.setHours(h, m, 0, 0);

  const utcDate = toZonedTime(localDate, timeZone);

  return {
    hour: utcDate.getUTCHours(),
    minute: utcDate.getUTCMinutes(),
  };
}

export function utcHourMinuteToLocalTime(
  utcHHmm: string,
  timeZone = BROWSER_TZ
) {
  const [h, m] = utcHHmm.split(":").map(Number);

  const now = new Date();
  const utcDate = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0)
  );

  const formatter = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  });

  return formatter.format(utcDate);
}

export function getTimeZone() {
  const offset = new Date().getTimezoneOffset();
  const o = Math.abs(offset);
  return `${
    (offset < 0 ? "+" : "-") + `00${Math.floor(o / 60)}`.slice(-2)
  }:${`00${o % 60}`.slice(-2)}`;
}

export function formatUtcDateTimeToLocal(utcString: string) {
  if (!utcString) return "";

  const date = new Date(utcString);

  const datePart = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

  return `${datePart}, ${timePart}`;
}

export function formatDateIso(dateString: string) {
  if (!dateString) return "";

  const date = new Date(`${dateString}T00:00:00Z`);

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}
