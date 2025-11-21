import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { z } from "zod";
import { localTimeToUtcHourMinute } from "@/lib/date";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(8),
  timeZone: z.string().min(1),
});

function getDefaultOrganizerSettings() {
  return {
    meetingDurationMinutes: 30,
    bufferBeforeMinutes: 10,
    bufferAfterMinutes: 10,
    minNoticeMinutes: 120,

    workingHoursJson: {
      mon: { enabled: true, start: "09:00", end: "17:00" },
      tue: { enabled: true, start: "09:00", end: "17:00" },
      wed: { enabled: true, start: "09:00", end: "17:00" },
      thu: { enabled: true, start: "09:00", end: "17:00" },
      fri: { enabled: true, start: "09:00", end: "17:00" },
      sat: { enabled: false, start: "09:00", end: "17:00" },
      sun: { enabled: false, start: "09:00", end: "17:00" },
    },
  };
}

function convertWorkingHoursToUtc(
  timeZone: string,
  workingHours: Record<string, { enabled: boolean; start: string; end: string }>
) {
  const out: any = {};

  for (const key of Object.keys(workingHours)) {
    const wh = workingHours[key];

    const { hour: startH, minute: startM } = localTimeToUtcHourMinute(
      wh.start,
      timeZone
    );

    const { hour: endH, minute: endM } = localTimeToUtcHourMinute(
      wh.end,
      timeZone
    );

    out[key] = {
      enabled: wh.enabled,
      start: `${startH.toString().padStart(2, "0")}:${startM
        .toString()
        .padStart(2, "0")}`,
      end: `${endH.toString().padStart(2, "0")}:${endM
        .toString()
        .padStart(2, "0")}`,
    };
  }

  return out;
}

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

async function generateUniquePublicSlug(name: string) {
  const base = slugifyName(name) || "user";
  let slug = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.organizer.findUnique({
      where: { publicSlug: slug },
    });

    if (!existing) return slug;

    slug = `${base}-${counter}`;
    counter++;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid input", errors: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, password, timeZone } = parsed.data;

    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.organizer.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const publicSlug = await generateUniquePublicSlug(name);

    const { organizer, settings } = await prisma.$transaction(async (tx) => {
      const createdOrganizer = await tx.organizer.create({
        data: {
          name,
          email: normalizedEmail,
          password: passwordHash,
          timeZone,
          publicSlug,
        },
      });

      const defaultSettings = getDefaultOrganizerSettings();

      const workingHoursUtc = convertWorkingHoursToUtc(
        timeZone,
        defaultSettings.workingHoursJson
      );

      const createdSettings = await tx.organizerSettings.create({
        data: {
          organizerId: createdOrganizer.id,
          meetingDurationMinutes: defaultSettings.meetingDurationMinutes,
          bufferBeforeMinutes: defaultSettings.bufferBeforeMinutes,
          bufferAfterMinutes: defaultSettings.bufferAfterMinutes,
          minNoticeMinutes: defaultSettings.minNoticeMinutes,
          workingHoursJson: workingHoursUtc,
        },
      });

      return { organizer: createdOrganizer, settings: createdSettings };
    });

    return NextResponse.json(
      {
        message: "Registered successfully",
        organizer: {
          id: organizer.id,
          name: organizer.name,
          email: organizer.email,
          timeZone: organizer.timeZone,
          publicSlug: organizer.publicSlug,
          createdAt: organizer.createdAt,
        },
        settings: {
          meetingDurationMinutes: settings.meetingDurationMinutes,
          bufferBeforeMinutes: settings.bufferBeforeMinutes,
          bufferAfterMinutes: settings.bufferAfterMinutes,
          minNoticeMinutes: settings.minNoticeMinutes,
          workingHours: settings.workingHoursJson,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error", err);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
