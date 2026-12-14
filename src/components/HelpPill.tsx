import { LifeBuoy } from "lucide-react";
import Link from "next/link";

export function HelpPill() {
  return (
    <Link href="/help" className="help-link" title="Get real help" aria-label="Get real help">
      <LifeBuoy size={20} aria-hidden="true" />
      <span>Get real help</span>
      <span className="short-help">Help</span>
    </Link>
  );
}
