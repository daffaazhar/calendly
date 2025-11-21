import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "./prisma";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const JWT_EXPIRES_IN = "7d";

export function signAuthToken(payload: { organizerId: string }) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyAuthToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as {
    organizerId: string;
    iat: number;
    exp: number;
  };
}

export async function requireOrganizer(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer "))
    throw NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const token = auth.slice("Bearer ".length).trim();
  if (!token) {
    throw NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = verifyAuthToken(token);

  const organizer = await prisma.organizer.findUnique({
    where: { id: payload.organizerId },
  });

  if (!organizer) {
    throw NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  return organizer;
}
