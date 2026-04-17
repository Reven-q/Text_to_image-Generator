import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";

const sessionCookieName = "image_app_session";
const sessionDurationMs = 1000 * 60 * 60 * 24 * 7;

function getSessionSecret() {
  return process.env.JWT_SECRET || "dev-only-jwt-secret-change-me";
}

function getJwtSecret() {
  return new TextEncoder().encode(getSessionSecret());
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

export async function createSessionToken(user) {
  return new SignJWT({
    name: user.name,
    email: user.email
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token) {
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload;
  } catch {
    return null;
  }
}

export function buildSessionCookie(token) {
  return {
    name: sessionCookieName,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: Math.floor(sessionDurationMs / 1000)
    }
  };
}

export function buildExpiredSessionCookie() {
  return {
    name: sessionCookieName,
    value: "",
    options: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0
    }
  };
}

export function getSessionCookieName() {
  return sessionCookieName;
}
