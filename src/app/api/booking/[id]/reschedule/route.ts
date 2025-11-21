import { NextRequest, NextResponse } from "next/server";
import { rescheduleSchema } from "@/schemas/booking";
import { prisma } from "@/lib/prisma";
import { requireOrganizer } from "@/lib/auth";
import { addMinutes, rangesOverlap } from "@/lib/date";
import { ACTIVE_BOOKING_STATUSES } from "@/const/booking";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const organizer = await requireOrganizer(req);
    const bookingId = params.id;

    const body = await req.json().catch(() => null);
    const parsed = rescheduleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid payload",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { startTime, endTime } = parsed.data;

    const startUtc = new Date(startTime);
    const endUtc = new Date(endTime);

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking || booking.organizerId !== organizer.id) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    if (!ACTIVE_BOOKING_STATUSES.includes(booking.status as any)) {
      return NextResponse.json(
        {
          message: "Only pending or confirmed bookings can be rescheduled.",
        },
        { status: 400 }
      );
    }

    const settings = await prisma.organizerSettings.findUnique({
      where: { organizerId: organizer.id },
    });

    if (!settings) {
      return NextResponse.json(
        { message: "Organizer settings not found" },
        { status: 500 }
      );
    }

    if (startUtc >= endUtc) {
      return NextResponse.json(
        { message: "Invalid time range" },
        { status: 400 }
      );
    }

    const expectedEnd = addMinutes(startUtc, settings.meetingDurationMinutes);

    if (expectedEnd.getTime() !== endUtc.getTime()) {
      return NextResponse.json(
        {
          message:
            "Slot duration does not match organizer meeting duration setting.",
        },
        { status: 400 }
      );
    }

    const nowUtc = new Date();
    const windowEndUtc = new Date(nowUtc.getTime() + 14 * 24 * 60 * 60 * 1000);

    if (startUtc > windowEndUtc) {
      return NextResponse.json(
        {
          message: "This slot is outside the allowed reschedule window.",
        },
        { status: 400 }
      );
    }

    const minNoticeCutoffUtc = addMinutes(nowUtc, settings.minNoticeMinutes);

    if (startUtc < minNoticeCutoffUtc) {
      return NextResponse.json(
        {
          message:
            "This slot is no longer reschedulable due to the minimum notice policy.",
        },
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
        id: { not: booking.id },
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
            "This slot conflicts with another booking (including buffer).",
        },
        { status: 409 }
      );
    }

    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        startTime: startUtc,
        endTime: endUtc,
      },
    });

    return NextResponse.json(
      {
        message: "Booking rescheduled successfully",
        booking: {
          id: updated.id,
          status: updated.status,
          startTime: updated.startTime,
          endTime: updated.endTime,
          inviteeName: updated.inviteeName,
          inviteeEmail: updated.inviteeEmail,
          updatedAt: updated.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof NextResponse) return err;

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
