"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { available, digest, invites, staff } from "@/lib/school";

export type Result = { error?: string; code?: string; ref?: string; school?: string; until?: string };
const expired = { error: "That code is unavailable. Check the code or ask for a new one." };

export async function issue(): Promise<Result> {
  const user = await requireUser();
  if (!staff(user)) return { error: "School access required." };
  const col = await invites();
  await Promise.all([
    col.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    col.createIndex({ student: 1 }, { unique: true, sparse: true }),
    col.createIndex({ ref: 1 }, { unique: true }),
    col.createIndex({ issuer: 1, expires: -1 }),
  ]);
  const issuer = user._id;
  if (await col.countDocuments({ issuer, expires: { $gt: new Date() } }) >= 200) return { error: "Close an old code before issuing more." };
  const code = randomBytes(8).toString("hex").toUpperCase().match(/.{4}/g)!.join("-");
  const ref = randomBytes(5).toString("hex").toUpperCase();
  const expires = new Date(Date.now() + 30 * 86400000);
  await col.insertOne({ _id: digest(code), issuer, office: user.schoolOffice!, expires, ref });
  revalidatePath("/school");
  return { code, ref };
}

export async function preview(_: Result, form: FormData): Promise<Result> {
  const user = await requireUser();
  if (staff(user)) return expired;
  const code = String(form.get("code") ?? "").trim().slice(0, 32);
  const row = await available(code);
  if (!row) return expired;
  return { code, ref: row.ref, school: row.office, until: row.expires.toISOString().slice(0, 10) };
}

export async function connect(_: Result, form: FormData): Promise<Result> {
  const user = await requireUser();
  if (staff(user) || form.get("agree") !== "on") return { error: "Review sharing before connecting." };
  const row = await available(String(form.get("code") ?? ""));
  if (!row || row.ref !== form.get("ref")) return expired;
  const col = await invites();
  const student = user._id;
  await col.deleteMany({ student, expires: { $lte: new Date() } });
  try {
    const result = await col.updateOne(
      { _id: row._id, student: { $exists: false }, expires: { $gt: new Date() } },
      { $set: { student } },
    );
    if (!result.modifiedCount) return expired;
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return { error: "Disconnect the current school first." };
    throw err;
  }
  revalidatePath("/school");
  return {};
}

export async function closeCode(ref: string) {
  const user = await requireUser();
  if (typeof ref !== "string") return;
  const scope = staff(user) ? { issuer: user._id, office: user.schoolOffice } : { student: user._id };
  await (await invites()).deleteOne({ ref, ...scope });
  revalidatePath("/school");
}
