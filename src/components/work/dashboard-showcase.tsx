import Image from "next/image";
import { BrowserFrame } from "@/components/work/browser-frame";
import type { CaseStudy } from "@/data/work";

/** The client system, shown the way each person sees it: the trainer on a desktop, the client on a phone. Demo data only. */
export function DashboardShowcase({ dashboards }: { dashboards: NonNullable<CaseStudy["dashboards"]> }) {
  const [lead, ...more] = dashboards.trainer;
  return (
    <div>
      <div>
        <p className="label">For the trainer</p>
        <figure className="mt-4">
          <BrowserFrame src={lead.src} alt={lead.alt} url="Trainer dashboard · demo data" sizes="(min-width: 1024px) 1100px, 100vw" />
          <figcaption className="mt-3 text-muted">{lead.caption}</figcaption>
        </figure>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {more.map((shot) => (
            <figure key={shot.src}>
              <BrowserFrame src={shot.src} alt={shot.alt} url="Trainer dashboard · demo data" sizes="(min-width: 1024px) 540px, 100vw" />
              <figcaption className="mt-3 text-muted">{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="mt-14">
        <p className="label">For the client, on their phone</p>
        <ul className="tour-scroll -mx-6 mt-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
          {dashboards.client.map((shot) => (
            <li key={shot.src} className="w-[62vw] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none">
              <figure>
                <div className="frame rounded-[28px] p-2">
                  <Image src={shot.src} alt={shot.alt} width={392} height={847} sizes="260px" className="block h-auto w-full rounded-[20px]" />
                </div>
                <figcaption className="mt-3 text-sm text-muted">{shot.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-8 text-sm text-muted">Screens show fictional demo data, not real clients.</p>
    </div>
  );
}
