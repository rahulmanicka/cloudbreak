"use server";

import { revalidatePath } from "next/cache";
import { postcard } from "@/content/breaks";
import { db, users } from "@/lib/db";
import { dayKey } from "@/lib/progress";
import { requireUser } from "@/lib/session";

export async function finishBreak(id: string) {
  const user = await requireUser();
  if (!postcard(id)) throw new Error("Unknown break");
  const at = new Date();
  const day = dayKey(at, user.tz);
  const userId = user._id;
  await (await db()).collection<{ _id: string; userId: typeof userId; id: string; at: Date }>("breaks")
    .updateOne({ _id: `${userId}:${day}:${id}` }, { $setOnInsert: { userId, id, at } }, { upsert: true });
  revalidatePath("/me");
  revalidatePath("/play");
  revalidatePath("/cove");
}

export async function pinPostcard(id: string) {
  const user = await requireUser();
  if (id !== "surf" && (!postcard(id) || !await (await db()).collection("breaks").findOne({ userId: user._id, id }))) {
    throw new Error("Collect this postcard first.");
  }
  await (await users()).updateOne({ _id: user._id }, { $set: { postcard: id } });
  revalidatePath("/me");
}
