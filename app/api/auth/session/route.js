import { NextResponse } from "next/server";
import {
  getCurrentSessionUser,
  getUserDashboard
} from "../../../../lib/server";

export async function GET() {
  const currentUser = await getCurrentSessionUser();

  if (!currentUser) {
    return NextResponse.json({ user: null, logs: [], generations: [] });
  }

  const dashboard = await getUserDashboard(currentUser.id);
  return NextResponse.json({
    user: currentUser,
    logs: dashboard.logs,
    generations: dashboard.generations
  });
}
