import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrowserFrame } from "@/components/work/browser-frame";
import { getPublishedWork, type CaseStudy } from "@/data/work";

function Label({ study }: { study: CaseStudy }) {
  return <p className="label">{study.card.label}</p>;
}

function Featured({ study }: { study: CaseStudy }) {
  return (
    <Link
      href={`/work/${study.slug}`}
      className="group grid items-center gap-6 border-y border-line-strong py-6 md:grid-cols-[1.25fr_1fr] md:gap-10 md:py-8"
    >
      <div className="relative pb-6 md:pb-8">
        <BrowserFrame src={study.frames.desktop} alt={study.frames.alt} url={study.liveUrl} priority sizes="(min-width: 1024px) 640px, 100vw" />
        {study.dashboards ? (
          <div className="frame absolute right-3 bottom-0 w-[28%] max-w-[150px] rounded-[18px] p-1 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] md:right-5">
            <Image src={study.dashboards.client[0].src} alt={study.dashboards.client[0].alt} width={392} height={847} sizes="150px" className="block h-auto w-full rounded-[14px]" />
          </div>
        ) : null}
      </div>
      <div>
        <Label study={study} />
        <h3 className="mt-3 font-display text-2xl leading-tight md:text-[1.875rem]">{study.card.headline}</h3>
        <p className="mt-3 max-w-[44ch] text-muted">{study.card.line}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {study.deliverables.map((item) => (
            <li key={item} className="rounded-full border border-line-strong px-3 py-1 text-sm text-muted">{item}</li>
          ))}
        </ul>
        {study.card.fact ? <p className="mt-5 text-sm text-muted">{study.card.fact}</p> : null}
        <span className="mt-5 inline-flex items-center gap-2 border-b border-accent pb-0.5 text-[0.9375rem] font-medium">
          View case study <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

function Card({ study }: { study: CaseStudy }) {
  return (
    <Link href={`/work/${study.slug}`} className="group block">
      <BrowserFrame src={study.frames.desktop} alt={study.frames.alt} url={study.liveUrl} sizes="(min-width: 1024px) 520px, 82vw" />
      <div className="pt-4">
        <Label study={study} />
        <h3 className="mt-2 font-display text-xl leading-tight transition-colors group-hover:text-accent md:text-2xl">{study.card.headline}</h3>
        <p className="mt-2 max-w-[48ch] text-muted">{study.card.line}</p>
        <p className="mt-3 flex items-center justify-between gap-4 text-sm text-muted">
          <span>{study.card.fact ?? ""}</span>
          <ArrowUpRight className="size-4 shrink-0 text-ink transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </p>
      </div>
    </Link>
  );
}

/** Home page work: one featured case, then the rest in a grid. A snap carousel on phones. */
export function WorkShowcase() {
  const [featured, ...rest] = getPublishedWork();
  return (
    <>
      <div className="hidden sm:block">
        <Featured study={featured} />
        <ul className="mt-10 grid grid-cols-2 gap-x-8 gap-y-10">
          {rest.map((study) => (
            <li key={study.slug}><Card study={study} /></li>
          ))}
        </ul>
      </div>
      <ul className="tour-scroll -mx-6 mt-8 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 sm:hidden">
        {[featured, ...rest].map((study) => (
          <li key={study.slug} className="w-[82vw] max-w-sm shrink-0 snap-start">
            <Card study={study} />
          </li>
        ))}
      </ul>
    </>
  );
}
