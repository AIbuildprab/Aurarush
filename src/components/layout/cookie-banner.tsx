"use client";

import Link from "next/link";
import { useState } from "react";
import { useConsent } from "@/hooks/useConsent";

/** Accept all and Reject all share one look and size, so neither is easier to press than the other. */
const choiceButton =
  "btn !min-h-11 flex-1 whitespace-nowrap border-line-strong bg-line !px-3 !py-2 !text-[0.9375rem] text-ink hover:border-ink";

/**
 * A short notice in the bottom corner (full width on phones). It never covers the page's main buttons:
 * on desktop it sits at the right edge, below the hero's call to action.
 * "Manage choices" shares the row with the two buttons so the card stays small; on a very narrow
 * screen it drops onto its own line.
 */
export function CookieBanner() {
  const { consent, ready, save } = useConsent();
  const [manage, setManage] = useState(false);
  const [embeds, setEmbeds] = useState(false);

  if (!ready || consent) return null;

  return (
    <div
      className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-50 sm:right-6 sm:bottom-6 sm:left-auto sm:w-[400px]"
      role="region"
      aria-label="Cookie choices"
    >
      <div className="cookie-in rounded-2xl border border-line-strong bg-surface p-4 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.75)]">
        <p className="text-[0.8125rem] leading-snug text-muted sm:text-[0.875rem]">
          We save one choice on your device: whether to allow third-party embeds. No analytics.{" "}
          <Link className="link whitespace-nowrap text-ink" href="/cookies">Cookie Policy</Link>
        </p>
        {manage ? (
          <label className="mt-1 flex min-h-11 items-center gap-3 text-[0.875rem]">
            <input type="checkbox" className="size-4" checked={embeds} onChange={(event) => setEmbeds(event.target.checked)} />
            Allow third-party embeds
          </label>
        ) : null}
        <div className={`${manage ? "mt-1" : "mt-3"} flex flex-wrap items-center justify-center gap-x-2 gap-y-1`}>
          <button type="button" className={choiceButton} onClick={() => save(true)}>
            Accept all
          </button>
          <button type="button" className={choiceButton} onClick={() => save(false)}>
            Reject all
          </button>
          {/* One button for both states, so keyboard focus stays on it when it changes from Manage to Save. */}
          <button
            type="button"
            className="btn btn-text !min-h-11 whitespace-nowrap !text-[0.875rem]"
            onClick={manage ? () => save(embeds) : () => setManage(true)}
          >
            {manage ? "Save my choices" : "Manage choices"}
          </button>
        </div>
      </div>
    </div>
  );
}
