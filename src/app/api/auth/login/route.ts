import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { signAuthToken } from "@/lib/auth";
import { loginSchema } from "@/schemas/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid input", errors: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const organizer = await prisma.organizer.findUnique({
      where: { email: normalizedEmail },
    });

    if (!organizer) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, organizer.password);
    if (!isValid) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = signAuthToken({ organizerId: organizer.id });

    return NextResponse.json(
      {
        message: "Login success",
        organizer: {
          id: organizer.id,
          name: organizer.name,
          email: organizer.email,
          timeZone: organizer.timeZone,
          publicSlug: organizer.publicSlug,
        },
        accessToken: token,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
