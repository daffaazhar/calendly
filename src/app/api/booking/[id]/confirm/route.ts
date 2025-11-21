import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizer } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const organizer = await requireOrganizer(req);
    const bookingId = params.id;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking || booking.organizerId !== organizer.id) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.status !== "PENDING") {
      return NextResponse.json(
        {
          message: "Only pending bookings can be confirmed.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: "CONFIRMED",
      },
    });

    return NextResponse.json(
      {
        message: "Booking confirmed successfully",
        booking: {
          id: updated.id,
          status: updated.status,
          startTime: updated.startTime,
          endTime: updated.endTime,
          inviteeName: updated.inviteeName,
          inviteeEmail: updated.inviteeEmail,
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
