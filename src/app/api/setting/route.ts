import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizer } from "@/lib/auth";
import { settingSchema, workingHoursSchema } from "@/schemas/setting";
import { OrganizerSettings } from "@prisma/client";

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
  } satisfies Partial<OrganizerSettings>;
}

export async function GET(req: NextRequest) {
  try {
    const organizer = await requireOrganizer(req);

    let settings = await prisma.organizerSettings.findUnique({
      where: { organizerId: organizer.id },
    });

    if (!settings) {
      const defaults = getDefaultOrganizerSettings();

      settings = await prisma.organizerSettings.create({
        data: {
          organizerId: organizer.id,
          meetingDurationMinutes: defaults.meetingDurationMinutes!,
          bufferBeforeMinutes: defaults.bufferBeforeMinutes!,
          bufferAfterMinutes: defaults.bufferAfterMinutes!,
          minNoticeMinutes: defaults.minNoticeMinutes!,
          workingHoursJson: defaults.workingHoursJson!,
        },
      });
    }

    const parsedWorkingHours = workingHoursSchema.safeParse(
      settings?.workingHoursJson
    );

    const workingHours = parsedWorkingHours.success
      ? parsedWorkingHours.data
      : getDefaultOrganizerSettings().workingHoursJson;

    const response = {
      meetingDurationMinutes: settings?.meetingDurationMinutes,
      bufferBeforeMinutes: settings?.bufferBeforeMinutes,
      bufferAfterMinutes: settings?.bufferAfterMinutes,
      minNoticeMinutes: settings?.minNoticeMinutes,
      workingHours,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error(err);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const organizer = await requireOrganizer(req);

    let json: unknown;
    try {
      json = await req.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const parsed = settingSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid input",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      meetingDurationMinutes,
      bufferBeforeMinutes,
      bufferAfterMinutes,
      minNoticeMinutes,
      workingHours,
    } = parsed.data;

    const updated = await prisma.organizerSettings.upsert({
      where: { organizerId: organizer.id },
      create: {
        organizerId: organizer.id,
        meetingDurationMinutes,
        bufferBeforeMinutes,
        bufferAfterMinutes,
        minNoticeMinutes,
        workingHoursJson: workingHours,
      },
      update: {
        meetingDurationMinutes,
        bufferBeforeMinutes,
        bufferAfterMinutes,
        minNoticeMinutes,
        workingHoursJson: workingHours,
      },
    });

    return NextResponse.json(
      {
        message: "Settings saved",
        settings: {
          meetingDurationMinutes: updated.meetingDurationMinutes,
          bufferBeforeMinutes: updated.bufferBeforeMinutes,
          bufferAfterMinutes: updated.bufferAfterMinutes,
          minNoticeMinutes: updated.minNoticeMinutes,
          workingHours,
        },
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
