import Link from "next/link";
import { BreakyAvatar } from "./BreakyAvatar";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Cloudbreak home">
      <BreakyAvatar size={40} />
      cloudbreak
    </Link>
  );
}
