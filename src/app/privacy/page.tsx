import { LegalDocument } from "@/components/layout/legal-document";
import { legalPages } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How AuraRush uses the details you send us, how long we keep them, and your rights.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return <LegalDocument title={legalPages.privacy.title} intro="How we use the details you send us." pathLabel="Privacy" sections={legalPages.privacy.sections} />;
}
