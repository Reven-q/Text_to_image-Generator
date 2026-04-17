import { NextResponse } from "next/server";
import { buildExpiredSessionCookie } from "../../../../lib/auth";
import { appendLog, getCurrentSessionUser } from "../../../../lib/server";

export async function POST() {
  const currentUser = await getCurrentSessionUser();
  const cookie = buildExpiredSessionCookie();
  const response = NextResponse.json({ success: true });

  if (currentUser) {
    await appendLog({ userId: currentUser.id, message: `${currentUser.email} signed out.` });
  }

  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
