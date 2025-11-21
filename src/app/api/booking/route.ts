import { NextRequest, NextResponse } from "next/server";
import { addMinutes, rangesOverlap } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { ACTIVE_BOOKING_STATUSES } from "@/const/booking";
import { bookingSchema, querySchema } from "@/schemas/booking";
import { requireOrganizer } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid payload",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { organizerSlug, startTime, endTime, name, email } = parsed.data;

    const organizer = await prisma.organizer.findUnique({
      where: { publicSlug: organizerSlug },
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
    const startUtc = new Date(startTime);
    const endUtc = new Date(endTime);

    if (startUtc >= endUtc) {
      return NextResponse.json(
        { message: "Invalid time range" },
        { status: 400 }
      );
    }

    const minNoticeCutoffUtc = addMinutes(nowUtc, settings.minNoticeMinutes);
    if (startUtc < minNoticeCutoffUtc) {
      return NextResponse.json(
        {
          message:
            "This slot is no longer bookable due to the minimum notice policy.",
        },
        { status: 400 }
      );
    }

    const expectedEnd = addMinutes(startUtc, settings.meetingDurationMinutes);
    if (expectedEnd.getTime() !== endUtc.getTime()) {
      return NextResponse.json(
        { message: "Slot duration does not match organizer setting." },
        { status: 400 }
      );
    }

    const windowEndUtc = new Date(nowUtc.getTime() + 14 * 24 * 60 * 60 * 1000);
    if (startUtc > windowEndUtc) {
      return NextResponse.json(
        { message: "This slot is outside the booking window." },
        { status: 400 }
      );
    }

    const bufferBefore = settings.bufferBeforeMinutes;
    const bufferAfter = settings.bufferAfterMinutes;

    const blockedStartForNew = addMinutes(startUtc, -bufferBefore);
    const blockedEndForNew = addMinutes(endUtc, bufferAfter);

    const existingBookings = await prisma.booking.findMany({
      where: {
        organizerId: organizer.id,
        status: { in: ACTIVE_BOOKING_STATUSES as any },
        startTime: { lt: blockedEndForNew },
        endTime: { gt: blockedStartForNew },
      },
    });

    const hasConflict = existingBookings.some((b) => {
      const bookingStartUtc = new Date(b.startTime);
      const bookingEndUtc = new Date(b.endTime);

      const blockedStartExisting = addMinutes(bookingStartUtc, -bufferBefore);
      const blockedEndExisting = addMinutes(bookingEndUtc, bufferAfter);

      return rangesOverlap(
        startUtc,
        endUtc,
        blockedStartExisting,
        blockedEndExisting
      );
    });

    if (hasConflict) {
      return NextResponse.json(
        {
          message:
            "This slot has just been taken or is too close to another meeting.",
        },
        { status: 409 }
      );
    }

    const booking = await prisma.booking.create({
      data: {
        organizerId: organizer.id,
        startTime: startUtc,
        endTime: endUtc,
        status: "PENDING",
        inviteeName: name,
        inviteeEmail: email,
      },
    });

    return NextResponse.json(
      {
        message: "Booking created",
        bookingId: booking.id,
        status: booking.status,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const organizer = await requireOrganizer(req);

    const url = new URL(req.url);
    const rawQuery = Object.fromEntries(url.searchParams.entries());

    const parsed = querySchema.safeParse(rawQuery);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid query parameters",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { from, to, status, page = 1, pageSize = 20 } = parsed.data;

    const now = new Date();
    const defaultTo = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const fromDate = from ? new Date(from) : now;
    const toDate = to ? new Date(to) : defaultTo;

    const where: any = {
      organizerId: organizer.id,
      startTime: { gte: fromDate },
      endTime: { lte: toDate },
    };

    where.status = status
      ? status
      : { in: ["PENDING", "CONFIRMED", "FINISHED", "CANCELLED"] };

    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        orderBy: { startTime: "asc" },
        skip,
        take: pageSize,
      }),
      prisma.booking.count({ where }),
    ]);

    const [pendingCount, confirmedCount, finishedCount, cancelledCount] =
      await Promise.all([
        prisma.booking.count({
          where: { organizerId: organizer.id, status: "PENDING" },
        }),
        prisma.booking.count({
          where: { organizerId: organizer.id, status: "CONFIRMED" },
        }),
        prisma.booking.count({
          where: { organizerId: organizer.id, status: "FINISHED" },
        }),
        prisma.booking.count({
          where: { organizerId: organizer.id, status: "CANCELLED" },
        }),
      ]);

    return NextResponse.json(
      {
        meta: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
          summary: {
            PENDING: pendingCount,
            CONFIRMED: confirmedCount,
            FINISHED: finishedCount,
            CANCELLED: cancelledCount,
          },
          range: {
            from: fromDate.toISOString(),
            to: toDate.toISOString(),
          },
        },
        organizer,
        items: items.map((b) => ({
          id: b.id,
          status: b.status,
          startTime: b.startTime,
          endTime: b.endTime,
          inviteeName: b.inviteeName,
          inviteeEmail: b.inviteeEmail,
          createdAt: b.createdAt,
          updatedAt: b.updatedAt,
        })),
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof Response) return err;
    console.error(err);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
