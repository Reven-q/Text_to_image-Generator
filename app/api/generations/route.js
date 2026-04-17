import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDatabase } from "../../../lib/mongodb";
import { appendLog, getCurrentSessionUser } from "../../../lib/server";

export async function POST(request) {
  const currentUser = await getCurrentSessionUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json();
  const prompt = body?.prompt?.trim();
  const imageUrl = body?.imageUrl?.trim();
  const model = body?.model?.trim();

  if (!prompt || !imageUrl || !model) {
    return NextResponse.json(
      { error: "Prompt, imageUrl, and model are required." },
      { status: 400 }
    );
  }

  const database = await getDatabase();
  const nextGeneration = {
    id: crypto.randomUUID(),
    userId: currentUser.id,
    prompt,
    imageUrl,
    model,
    createdAt: new Date().toISOString()
  };

  await database.collection("generations").insertOne(nextGeneration);
  await appendLog({ userId: currentUser.id, message: `${currentUser.email} generated an image.` });

  return NextResponse.json({ generation: nextGeneration }, { status: 201 });
}
