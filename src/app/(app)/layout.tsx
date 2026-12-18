import Link from "next/link";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import { Brand } from "@/components/Brand";
import { Avatar } from "@/components/Avatar";
import { Star } from "lucide-react";
import { FloatingBreaky } from "@/components/FloatingBreaky";
import { HelpPill } from "@/components/HelpPill";
import { NativeAppTabs } from "@/components/NativeAppTabs";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser().catch(() => null);
  return (
    <div className="app-shell min-h-app">
      <AppBar>
        <Brand href="/cove" />
        <BottomNav signedIn={!!user} />
        <div className="account-tools flex items-center gap-2 font-extrabold">
          {user && (
            <Link
              href="/learn"
              className="xp-link flex min-h-11 items-center gap-1 whitespace-nowrap text-sm max-[359px]:text-xs"
            >
              <Star aria-hidden size={18} className="hidden fill-sun text-sun-dark min-[360px]:block" /> {user.xp} XP
            </Link>
          )}
          <HelpPill />
          {user ? (
            <Link
              href="/me"
              aria-label="Your profile and settings"
              className="profile-link flex min-h-11 items-center justify-center gap-2"
            >
              <Avatar name={user.username} size={36} />
              <span className="profile-name hidden lg:block">{user.username}</span>
            </Link>
          ) : (
            <Link href="/login" className="login-link rounded-full bg-ink px-4 py-3 text-center text-sm text-white">
              Log in
            </Link>
          )}
        </div>
      </AppBar>
      <main className="app-content">{children}</main>
      {user && <FloatingBreaky />}
      <NativeAppTabs />
    </div>
  );
}
