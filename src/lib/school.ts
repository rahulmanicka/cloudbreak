import "server-only";
import { createHash } from "node:crypto";
import type { ObjectId } from "mongodb";
import { LESSONS } from "@/content/lessons";
import { db, users, type UserDoc } from "./db";

interface Invite {
  _id: string;
  issuer: ObjectId;
  office: string;
  ref: string;
  expires: Date;
  student?: ObjectId;
}

export function digest(code: string) {
  const clean = code.replace(/[\s-]/g, "").toUpperCase();
  return /^[A-F0-9]{16}$/.test(clean) ? createHash("sha256").update(clean).digest("hex") : "";
}

export function staff(user: UserDoc) {
  return user.ageBracket === "18+" && !!user.schoolOffice;
}

export async function invites() {
  return (await db()).collection<Invite>("schoolInvites");
}

export async function available(code: string) {
  const hash = digest(code);
  if (!hash) return null;
  const row = await (await invites()).findOne({ _id: hash, student: { $exists: false }, expires: { $gt: new Date() } });
  if (!row) return null;
  const owner = await (await users()).findOne({ _id: row.issuer, schoolOffice: row.office, ageBracket: "18+" }, { projection: { _id: 1 } });
  return owner ? row : null;
}

export async function completedBy(ids: ObjectId[]) {
  const counts = new Map<string, Set<string>>();
  if (ids.length) {
    const records = (await db()).collection("lessonProgress").find({
      userId: { $in: ids }, lessonSlug: { $in: LESSONS.map(l => l.slug) },
    }, { projection: { userId: 1, lessonSlug: 1, _id: 0 } });
    for await (const record of records) {
      const key = record.userId.toString();
      const slugs = counts.get(key) ?? new Set<string>();
      counts.set(key, slugs.add(record.lessonSlug));
    }
  }
  return (id: ObjectId) => counts.get(id.toString())?.size ?? 0;
}
