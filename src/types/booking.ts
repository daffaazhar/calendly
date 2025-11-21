import { z } from "zod";
import { bookingSchema } from "@/schemas/booking";
import { Response } from "@/lib/http";
import { Organizer } from "./organizer";

export type BookingStatus = "PENDING" | "CONFIRMED" | "FINISHED" | "CANCELLED";

export type BookingPayload = z.infer<typeof bookingSchema>;

export type CreateBookingResponse = Response & {
  bookingId: string;
  status: string;
};

export type Booking = {
  id: string;
  status: BookingStatus;
  startTime: string;
  endTime: string;
  inviteeName: string;
  inviteeEmail: string;
  createdAt: string;
  updatedAt: string;
};

export type BookingResponse = {
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    summary: Record<BookingStatus, number>;
    range: { from: string; to: string };
  };
  organizer: Organizer;
  items: Booking[];
};

export type RescheduleBookingPayload = {
  bookingId: string;
  startTime: string;
  endTime: string;
};

export type ActionBookingResponse = {
  message: string;
  booking: Booking;
};

export type ActionBookingPayload = {
  bookingId: string;
};
