import Link from "next/link";
import { ChevronLeft, Wind } from "lucide-react";
import { Brand } from "@/components/Brand";
import { HelpPill } from "@/components/HelpPill";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="account-screen">
      <div className="account-scene">
        <Brand href="/cove" />
      </div>
      <div className="account-body">
        <header className="mx-auto flex max-w-md items-center gap-4 py-2 font-extrabold">
          <Link href="/cove" className="mr-auto flex min-h-11 items-center text-sky-dark">
            <ChevronLeft size={20} /> The Cove
          </Link>
          <Link href="/sos" className="flex min-h-11 items-center gap-1">
            <Wind size={18} /> SOS
          </Link>
          <HelpPill />
        </header>
        <main className="mx-auto max-w-md py-5">{children}</main>
      </div>
    </div>
  );
}
