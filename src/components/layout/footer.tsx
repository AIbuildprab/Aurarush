import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { services } from "@/data/services";
import { navigation, site } from "@/data/site";

function legalLine() {
  const { entity, companyNumber, address, vatNumber, icoNumber } = site.legal;
  const parts = [
    entity ? `AuraRush is a trading name of ${entity}` : "",
    companyNumber ? `registered in England and Wales, company number ${companyNumber}` : "",
    address ? `Registered office: ${address}` : "",
    vatNumber ? `VAT number ${vatNumber}` : "",
    icoNumber ? `ICO registration ${icoNumber}` : "",
  ].filter(Boolean);
  return parts.length ? `${parts.join(". ")}.` : null;
}

export function Footer() {
  const details = legalLine();

  return (
    <footer className="theme-ink relative bg-paper text-ink">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#3a82c0,#a23b8c,#f08a2a,transparent)] opacity-60" />
      <div className="container-wide grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-12 lg:gap-x-10 lg:py-16">
        <div className="col-span-2 lg:col-span-4">
          <Logo />
          <p className="mt-5 max-w-[34ch] text-muted">
            Websites and marketing for local businesses.
          </p>
          <dl className="mt-6 grid gap-4 text-[0.9375rem]">
            <div>
              <dt className="label">Email</dt>
              <dd className="mt-1"><a className="link" href={`mailto:${site.email}`}>{site.email}</a></dd>
            </div>
            <div>
              <dt className="label">Based in</dt>
              <dd className="mt-1 text-muted">{site.location}. {site.reach}</dd>
            </div>
          </dl>
        </div>
        <div className="col-span-2 lg:col-span-4">
          <h2 className="label">Services</h2>
          <ul className="mt-3 grid gap-x-6 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4">
            {services.map((service) => (
              <li key={service.slug}>
                <Link className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-ink lg:min-h-9" href={`/services/${service.slug}`}>{service.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-2">
          <h2 className="label">Explore</h2>
          <ul className="mt-3 grid">
            {navigation.primary.map((link) => (
              <li key={link.href}>
                <Link className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-ink lg:min-h-9" href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-2">
          <h2 className="label">Company</h2>
          <ul className="mt-3 grid">
            {navigation.company.map((link) => (
              <li key={link.href}>
                <Link className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-ink lg:min-h-9" href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-wide pt-6 pb-24 text-sm text-muted lg:pb-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p>© 2026 AuraRush. All rights reserved.</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {navigation.legal.map((link) => (
                <li key={link.href}>
                  <Link className="inline-flex min-h-11 items-center transition-colors hover:text-ink" href={link.href}>{link.label}</Link>
                </li>
              ))}
              <li>
                <a className="inline-flex min-h-11 items-center transition-colors hover:text-ink" href="#top">Back to top ↑</a>
              </li>
            </ul>
          </div>
          {details ? <p className="mt-2 max-w-[80ch] text-xs">{details}</p> : null}
        </div>
      </div>
    </footer>
  );
}
