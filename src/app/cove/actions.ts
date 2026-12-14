"use server";

import { revalidatePath } from "next/cache";
import { LESSONS } from "@/content/lessons";
import { canWear, type Look } from "@/content/cove";
import { db, users } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function dismissCoveTour() {
  const user = await requireUser();
  await (await users()).updateOne({ _id: user._id }, { $set: { coveTourSeen: true } });
  revalidatePath("/cove");
}

export async function saveLook(look: Look) {
  const user = await requireUser();
  const d = await db();
  const filter = { userId: user._id };
  const [activities, completed] = await Promise.all([
    d.collection("breaks").distinct<string>("id", filter),
    d.collection("lessonProgress").distinct<string>("lessonSlug", filter),
  ]);
  const lessons = LESSONS.filter(l => completed.includes(l.slug)).length;
  if (!canWear(look, { activities, lessons })) return false;
  const { room, outfit } = look;
  await (await users()).updateOne({ _id: user._id }, { $set: { cove: { room, outfit } } });
  for (const path of ["/cove", "/home", "/me"]) revalidatePath(path);
  return true;
}
