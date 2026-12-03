import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";

/** Services as a ruled index list: number, name, one line, arrow. Colour is one small dot per row. */
export function ServiceBento() {
  return (
    <ul className="border-t border-line-strong">
      {services.map((service, index) => (
        <li key={service.slug} className="border-b border-line">
          <Link
            href={`/services/${service.slug}`}
            className="group/row grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 px-1 py-5 transition-colors hover:bg-white/[0.03] focus-visible:bg-white/[0.03] md:grid-cols-[3.5rem_minmax(0,22rem)_1fr_auto] md:items-center md:gap-x-8 md:px-3 md:py-6"
          >
            <span className="flex items-center gap-2 text-sm font-medium text-muted tabular-nums">
              <span className="size-2 rounded-full" style={{ background: service.accent }} aria-hidden="true" />
              {String(index + 1).padStart(2, "0")}
            </span>
            <ArrowUpRight className="col-start-2 row-span-3 row-start-1 size-5 self-center text-muted transition-all duration-200 group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 group-hover/row:text-ink md:col-start-4 md:row-span-1 md:row-start-1" aria-hidden="true" />
            <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-2xl leading-tight transition-colors group-hover/row:text-[var(--service-accent)] md:text-3xl" style={{ ["--service-accent" as string]: service.accent }}>
              {service.name}
              {service.startHere ? <span className="rounded-full bg-white px-2.5 py-0.5 font-sans text-xs font-semibold text-[#0b0910]">Start here</span> : null}
            </h3>
            <p className="max-w-[48ch] text-muted md:col-start-3 md:row-start-1">{service.menu}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
