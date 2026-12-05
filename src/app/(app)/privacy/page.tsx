import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { PRIVACY } from "@/content/legal";

export const metadata: Metadata = { title: "Privacy Policy · Cloudbreak" };

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" sections={PRIVACY} />;
}
