import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { COMMUNITY_RULES, TERMS } from "@/content/legal";

export const metadata: Metadata = { title: "Terms of Use · Cloudbreak" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      intro="Using Cloudbreak means you agree to these terms and the community rules below."
      sections={[
        ...TERMS,
        { title: "The community rules", body: COMMUNITY_RULES.map((r) => `${r.title}: ${r.body}`) },
      ]}
    />
  );
}
