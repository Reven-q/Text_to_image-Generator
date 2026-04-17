import { NextResponse } from "next/server";
import {
  buildSessionCookie,
  createSessionToken,
  hashPassword
} from "../../../../lib/auth";
import { getDatabase } from "../../../../lib/mongodb";
import { appendLog, sanitizeUser } from "../../../../lib/server";

export async function POST(request) {
  const body = await request.json();
  const name = body?.name?.trim();
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password || "";

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Name, email, and password are required." },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  const database = await getDatabase();
  const usersCollection = database.collection("users");
  const existingUser = await usersCollection.findOne({ email });

  if (existingUser) {
    return NextResponse.json(
      { error: "An account with that email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);
  const nextUser = {
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString()
  };

  const insertResult = await usersCollection.insertOne(nextUser);
  const insertedUser = {
    ...nextUser,
    _id: insertResult.insertedId
  };
  await appendLog({ userId: insertedUser._id.toString(), message: `${email} created an account.` });

  const sessionToken = await createSessionToken({
    id: insertedUser._id.toString(),
    name: insertedUser.name,
    email: insertedUser.email
  });
  const cookie = buildSessionCookie(sessionToken);
  const response = NextResponse.json({ user: sanitizeUser(insertedUser) }, { status: 201 });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
