import { NextResponse } from "next/server";
import { getSession, SESSION_COOKIE } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function POST() {
  const session = await getSession();
  if (session) {
    await logActivity({
      userId: session.userId,
      username: session.username,
      action: "LOGOUT",
      entityType: "AUTH",
      entityId: session.userId,
      details: `User ${session.username} logout`,
    });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
