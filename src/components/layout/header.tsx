"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { BookCall } from "@/components/layout/book-call";
import { CustomerLogin } from "@/components/layout/customer-login";
import { Logo } from "@/components/ui/logo";
import { services } from "@/data/services";
import { navigation, site } from "@/data/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** What each Company link is for, shown under its name in the menu. */
const companyLinks = [
  { href: "/about", label: "About", text: "Who we are and where we work" },
  { href: "/how-we-work", label: "How we work", text: "Four steps, from first call to results" },
  { href: "/trust", label: "Our promises", text: "What you can hold us to" },
  { href: "/contact", label: "Contact", text: "Send us a message" },
] as const;

/**
 * A header menu that opens on hover or click, and closes on Escape, an outside click or a page change.
 * It is keyed to the page it was opened on, so navigating closes it without an effect.
 */
function Dropdown({
  label,
  current,
  widthClass,
  children,
}: {
  label: string;
  current: boolean;
  widthClass: string;
  children: (close: () => void) => React.ReactNode;
}) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = () => setOpenPath(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenPath(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative" onMouseEnter={() => setOpenPath(pathname)} onMouseLeave={close}>
      <button
        ref={buttonRef}
        type="button"
        className="nav-link"
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={current ? "page" : undefined}
        onClick={() => setOpenPath(pathname)}
      >
        {label}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open ? (
        <div id={panelId} role="menu" aria-label={label} className={cn("absolute top-full left-1/2 -translate-x-1/2 pt-3", widthClass)}>
          <div className="rounded-2xl border border-line-strong bg-surface p-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]">{children(close)}</div>
        </div>
      ) : null}
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  // The phone menu is keyed to the page it was opened on, so navigating closes it without an effect.
  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const mobileOpen = mobilePath === pathname;

  return (
    <header id="top" className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="container-wide flex h-16 items-center justify-between gap-3 lg:h-[72px] lg:gap-6">
        <Link href="/" aria-label="AuraRush home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          <Dropdown label="Services" current={isActive(pathname, "/services")} widthClass="w-[640px]">
            {(close) => (
              <div className="grid grid-cols-2 gap-1">
                {services.map((service) => (
                  <Link
                    key={service.slug}
                    role="menuitem"
                    href={`/services/${service.slug}`}
                    onClick={close}
                    className="group flex gap-3 rounded-xl p-3 hover:bg-white/5"
                  >
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: service.accent, boxShadow: `0 0 12px ${service.accent}` }} aria-hidden="true" />
                    <span>
                      <span className="flex items-center gap-1 font-medium">
                        {service.name}
                        <ArrowUpRight className="card-arrow size-4 text-muted" aria-hidden="true" />
                      </span>
                      <span className="block text-sm text-muted">{service.menu}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Dropdown>

          {navigation.primary
            .filter((link) => link.href !== "/services")
            .map((link) => (
              <Link key={link.href} href={link.href} className="nav-link" aria-current={isActive(pathname, link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}

          <Dropdown label="Company" current={companyLinks.some((link) => isActive(pathname, link.href))} widthClass="w-[340px]">
            {(close) => (
              <div className="grid gap-1">
                {companyLinks.map((link) => (
                  <Link key={link.href} role="menuitem" href={link.href} onClick={close} className="group flex items-start justify-between gap-3 rounded-xl p-3 hover:bg-white/5">
                    <span>
                      <span className="block font-medium">{link.label}</span>
                      <span className="block text-sm text-muted">{link.text}</span>
                    </span>
                    <ArrowUpRight className="card-arrow mt-1 size-4 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </Dropdown>
        </nav>

        <div className="flex items-center gap-1 lg:gap-3">
          <BookCall className="!min-h-10 !rounded-full !px-4 !text-[0.9375rem] lg:!min-h-11 lg:!rounded-md lg:!px-5 lg:!text-base" />
          <CustomerLogin className="hidden !min-h-11 lg:inline-flex" />
          <Dialog.Root open={mobileOpen} onOpenChange={(open) => setMobilePath(open ? pathname : null)}>
            <Dialog.Trigger asChild>
              <button type="button" className="inline-flex size-11 items-center justify-center lg:hidden" aria-label="Open menu">
                <span className="hamburger" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
              <Dialog.Content className="fixed inset-0 z-50 flex w-full flex-col overflow-y-auto bg-paper p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                <div className="flex items-center justify-between">
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
                  <Logo />
                  <Dialog.Close asChild>
                    <button type="button" className="inline-flex size-11 items-center justify-center" aria-label="Close menu">
                      <X className="size-6" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>
                <nav aria-label="Mobile" className="mt-6 grid">
                  <details className="group border-t border-line">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between font-display text-3xl font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
                      Services
                      <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="grid pb-4">
                      {services.map((service) => (
                        <li key={service.slug}>
                          <Link href={`/services/${service.slug}`} className="flex min-h-11 items-center gap-3 text-muted">
                            <span className="size-2 rounded-full" style={{ background: service.accent }} aria-hidden="true" />
                            {service.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                  {[...navigation.primary.filter((link) => link.href !== "/services"), ...companyLinks].map((link) => (
                    <Link key={link.href} href={link.href} className="flex min-h-16 items-center justify-between border-t border-line font-display text-3xl font-semibold tracking-tight">
                      {link.label}
                      <ArrowUpRight className="size-5 text-muted" aria-hidden="true" />
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto border-t border-line pt-6">
                  <BookCall className="w-full" />
                  <CustomerLogin className="mt-3 w-full" />
                  <p className="mt-4 text-sm text-muted">
                    <a className="link text-ink" href={`mailto:${site.email}`}>{site.email}</a> · {site.location}
                  </p>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
