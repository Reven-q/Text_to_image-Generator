import { NextResponse } from "next/server";
import {
  buildSessionCookie,
  createSessionToken,
  verifyPassword
} from "../../../../lib/auth";
import { getDatabase } from "../../../../lib/mongodb";
import { appendLog, sanitizeUser } from "../../../../lib/server";

export async function POST(request) {
  const body = await request.json();
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password || "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const database = await getDatabase();
  const user = await database.collection("users").findOne({ email });

  if (!user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const isValid = await verifyPassword(password, user.passwordHash);

  if (!isValid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await appendLog({ userId: user._id.toString(), message: `${user.email} signed in.` });

  const sessionToken = await createSessionToken({
    id: user._id.toString(),
    name: user.name,
    email: user.email
  });
  const cookie = buildSessionCookie(sessionToken);
  const response = NextResponse.json({ user: sanitizeUser(user) });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
