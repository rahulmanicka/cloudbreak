import { suggestBreak, postcard } from "@/content/breaks";
import { currentUser } from "@/lib/session";
import { db } from "@/lib/db";
import { Play } from "./Play";

export default async function PlayPage({ searchParams }: { searchParams: Promise<{ from?: string; pick?: string; game?: string }> }) {
  const { from, pick, game } = await searchParams;
  const user = await currentUser();
  const collected = user ? await (await db()).collection("breaks").distinct<string>("id", { userId: user._id }) : [];
  return <Play collected={collected} signedIn={!!user} fromCove={from === "cove"} hoops={game === "hoops"}
    start={postcard(pick)?.id ?? suggestBreak(collected, user?.interests ?? []).id} direct={!!postcard(pick)} />;
}
