import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  addMinutes,
  getDayKeyFromDate,
  rangesOverlap,
  toDateStringUtc,
} from "@/lib/date";
import { ACTIVE_BOOKING_STATUSES } from "@/const/booking";

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = await params;

  const organizer = await prisma.organizer.findUnique({
    where: { publicSlug: slug },
  });

  if (!organizer) {
    return NextResponse.json(
      { message: "Organizer not found" },
      { status: 404 }
    );
  }

  const settings = await prisma.organizerSettings.findUnique({
    where: { organizerId: organizer.id },
  });

  if (!settings) {
    return NextResponse.json(
      { message: "Organizer settings have not been set" },
      { status: 500 }
    );
  }

  const nowUtc = new Date();
  const windowEndUtc = new Date(nowUtc.getTime() + 14 * 24 * 60 * 60 * 1000);
  const minNoticeCutoffUtc = addMinutes(nowUtc, settings.minNoticeMinutes);

  const bookings = await prisma.booking.findMany({
    where: {
      organizerId: organizer.id,
      status: { in: ACTIVE_BOOKING_STATUSES as any },
      startTime: { lt: windowEndUtc },
      endTime: { gt: nowUtc },
    },
  });

  const blackouts = await prisma.blackoutDate.findMany({
    where: {
      organizerId: organizer.id,
      date: {
        gte: new Date(toDateStringUtc(nowUtc)),
        lt: new Date(toDateStringUtc(windowEndUtc)),
      },
    },
  });
  const blackoutDateSet = new Set(
    blackouts.map((b) => toDateStringUtc(b.date))
  );

  const workingHoursJson = settings.workingHoursJson as Record<
    string,
    { enabled: boolean; start: string; end: string }
  >;

  const days: {
    date: string;
    slots: { startTime: string; endTime: string }[];
  }[] = [];

  const duration = settings.meetingDurationMinutes;
  const bufferBefore = settings.bufferBeforeMinutes;
  const bufferAfter = settings.bufferAfterMinutes;

  for (let i = 0; i < 14; i++) {
    const dayDateUtc = new Date(
      Date.UTC(
        nowUtc.getUTCFullYear(),
        nowUtc.getUTCMonth(),
        nowUtc.getUTCDate() + i,
        0,
        0,
        0
      )
    );
    const dateStr = toDateStringUtc(dayDateUtc);

    if (blackoutDateSet.has(dateStr)) {
      days.push({ date: dateStr, slots: [] });
      continue;
    }

    const dayKey = getDayKeyFromDate(dayDateUtc);
    const wh = workingHoursJson[dayKey];

    if (!wh || !wh.enabled) {
      days.push({ date: dateStr, slots: [] });
      continue;
    }

    const [startH, startM] = wh.start.split(":").map(Number);
    const [endH, endM] = wh.end.split(":").map(Number);

    const workStartUtc = new Date(
      Date.UTC(
        dayDateUtc.getUTCFullYear(),
        dayDateUtc.getUTCMonth(),
        dayDateUtc.getUTCDate(),
        startH,
        startM,
        0,
        0
      )
    );
    const workEndUtc = new Date(
      Date.UTC(
        dayDateUtc.getUTCFullYear(),
        dayDateUtc.getUTCMonth(),
        dayDateUtc.getUTCDate(),
        endH,
        endM,
        0,
        0
      )
    );

    if (workEndUtc <= workStartUtc) {
      days.push({ date: dateStr, slots: [] });
      continue;
    }

    const slots: { startTime: string; endTime: string }[] = [];

    let slotStartUtc = new Date(workStartUtc);

    while (true) {
      const slotEndUtc = addMinutes(slotStartUtc, duration);
      if (slotEndUtc > workEndUtc) break;

      if (slotStartUtc < minNoticeCutoffUtc) {
        slotStartUtc = addMinutes(slotStartUtc, duration);
        continue;
      }

      const isBlockedByBooking = bookings.some((booking) => {
        const bookingStartUtc = new Date(booking.startTime);
        const bookingEndUtc = new Date(booking.endTime);

        const blockedStartUtc = addMinutes(bookingStartUtc, -bufferBefore);
        const blockedEndUtc = addMinutes(bookingEndUtc, bufferAfter);

        return rangesOverlap(
          slotStartUtc,
          slotEndUtc,
          blockedStartUtc,
          blockedEndUtc
        );
      });

      if (!isBlockedByBooking) {
        slots.push({
          startTime: slotStartUtc.toISOString(),
          endTime: slotEndUtc.toISOString(),
        });
      }

      slotStartUtc = addMinutes(slotStartUtc, duration);
    }

    days.push({ date: dateStr, slots });
  }

  return NextResponse.json(
    {
      organizer: {
        name: organizer.name,
        slug: organizer.publicSlug,
        timeZone: organizer.timeZone,
      },
      days,
    },
    { status: 200 }
  );
}
