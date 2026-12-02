import { LegalDocument } from "@/components/layout/legal-document";
import { legalPages } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description: "What AuraRush stores on your device: one cookie choice. No analytics are loaded.",
  path: "/cookies",
});

export default function CookiesPage() {
  return <LegalDocument title={legalPages.cookies.title} intro="What we store on your device." pathLabel="Cookies" sections={legalPages.cookies.sections} />;
}
