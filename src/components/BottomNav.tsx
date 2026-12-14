"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, MessageCircle, Siren, House, Users } from "lucide-react";

// Get real help is available separately in the app bar.
const TABS = [
  { href: "/home", label: "Today", Icon: House, match: ["/home"] },
  { href: "/learn", label: "Learn", Icon: BookOpen, match: ["/learn"] },
  { href: "/coach", label: "Coach", Icon: MessageCircle, match: ["/coach"] },
  { href: "/c", label: "Community", Icon: Users, match: ["/c", "/p"] },
  { href: "/sos", label: "SOS", Icon: Siren, match: ["/sos"] },
];

const GUEST_TABS = TABS.filter(({ href }) => ["/home", "/learn", "/sos"].includes(href));

export function BottomNav({ signedIn }: { signedIn: boolean }) {
  const tabs = signedIn ? TABS : GUEST_TABS;
  const path = usePathname();
  return (
    <nav aria-label="Main" className="app-nav">
      <ul className="mx-auto flex max-w-lg justify-around lg:flex-col lg:gap-2">
        {tabs.map(({ href, label, Icon, match }) => {
          const active = match.some((m) => path === m || path.startsWith(m + "/"));
          const sos = label === "SOS";
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className={`tab ${sos ? "sos" : ""}`}>
                <span>
                  <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
