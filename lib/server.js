import crypto from "node:crypto";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { getSessionCookieName, verifySessionToken } from "./auth";
import { getDatabase } from "./mongodb";

export function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

export async function getCurrentSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;
  const payload = await verifySessionToken(token);

  if (!payload?.sub) {
    return null;
  }

  const database = await getDatabase();
  const user = await database.collection("users").findOne({
    _id: new ObjectId(payload.sub)
  });

  return user ? sanitizeUser(user) : null;
}

export async function appendLog({ userId, message }) {
  const database = await getDatabase();
  const nextLog = {
    id: crypto.randomUUID(),
    userId,
    message,
    createdAt: new Date().toISOString()
  };

  await database.collection("logs").insertOne(nextLog);
  return nextLog;
}

export async function getUserDashboard(userId) {
  const database = await getDatabase();

  return {
    logs: await database
      .collection("logs")
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(12)
      .toArray(),
    generations: await database
      .collection("generations")
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(24)
      .toArray()
  };
}
