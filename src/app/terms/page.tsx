import { LegalDocument } from "@/components/layout/legal-document";
import { legalPages } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Terms",
  description: "The ground rules for using the AuraRush website and working with us.",
  path: "/terms",
});

export default function TermsPage() {
  return <LegalDocument title={legalPages.terms.title} intro="The ground rules for using this site and working with us." pathLabel="Terms" sections={legalPages.terms.sections} />;
}