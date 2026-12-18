"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { claimNativeTabs, NATIVE_TABS, setNativeTabs } from "@/lib/native";

/** iPhone app only: keeps the native glass tab bar on the regular app pages (lessons, community, SOS...).
 *  Every tab leads back into the Cove; these pages all hang off the Explore map. Renders nothing. */
export function NativeAppTabs() {
  const path = usePathname();
  const router = useRouter();

  useEffect(() => claimNativeTabs((i) => router.push(NATIVE_TABS[i].href)), [router]);

  useEffect(() => {
    // A lesson in progress gets the whole screen; the full dashboard is the Today tab's big sibling.
    setNativeTabs(!path.startsWith("/learn/"), path.startsWith("/home") ? 1 : 0);
  }, [path]);

  return null;
}
