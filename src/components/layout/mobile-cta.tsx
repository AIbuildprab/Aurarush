"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookCall } from "@/components/layout/book-call";
import { useConsent } from "@/hooks/useConsent";

/**
 * A "Book a call" bar pinned to the bottom of the screen on phones, so the call to action stays in reach below the header pill.
 * It stays out of the way: not on the contact page, not while the cookie notice is showing,
 * and on the home page only after the hero (which has its own button) has scrolled away.
 */
export function MobileCta() {
  const pathname = usePathname();
  const { consent, ready } = useConsent();
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!ready || !consent) return null;
  if (pathname === "/contact") return null;
  if (pathname === "/" && !pastHero) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-paper/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
      <BookCall className="w-full" />
    </div>
  );
}
