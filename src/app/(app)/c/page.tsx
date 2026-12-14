import { requireUser } from "@/lib/session";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Feed } from "./Feed";

export default async function Community({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const user = await requireUser();
  return <>
    {(await searchParams).from === "cove" &&
      <Link className="mb-2 flex min-h-11 items-center gap-2 font-black text-sky-dark" href="/cove"><ArrowLeft size={18} /> The Cove</Link>}
    <Feed user={user} />
  </>;
}
