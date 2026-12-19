"use client";

import Image from "next/image";
import Link from "next/link";
import { routes } from "@/lib/routes";
import { track } from "@/lib/analytics";
import { useTranslation } from "@/lib/i18n";
import Accent from "./Accent";
import { LAB, PRODUCTS, type LabStatus } from "@/lib/work";

/**
 * Work, ordered by what a buyer is asking: "has he built real products?"
 * Things people use lead: a product Ian co-founded, two client builds and
 * an open-source app. Personal tools follow in the lab row.
 *
 * Every image is a real screenshot of the live product (1440x900, 2x),
 * never an illustration.
 */




const isExternal = (url: string) => /^https?:/.test(url);
const heading = (name: string) => (name === "StockSnap" ? "StockSnap Mobile Vehicle Stocktaking" : name);

/**
 * Selected work as plain rows: screenshot left, what it is right, a hairline
 * between each. No panels, no pinned deck, nothing that locks the scroll.
 * The whole row is the link.
 */
function WorkList() {
  return (
    <ul className="mt-10 border-t px-5 md:mx-14 md:px-0 lg:mx-20" style={{ borderColor: "rgb(var(--shaft-border))" }}>
      {PRODUCTS.map((p) => (
        <li key={p.name} className="border-b" style={{ borderColor: "rgb(var(--shaft-border))" }}>
          <a
            href={p.url}
            {...track("work-open", { project: p.name })}
            target={isExternal(p.url) ? "_blank" : undefined}
            rel={isExternal(p.url) ? "noopener noreferrer" : undefined}
            className="group grid gap-6 py-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-12 md:py-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgb(var(--shaft-crimson-text))]"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image
                src={p.image}
                alt={`The ${p.display ?? p.name} homepage`}
                fill
                sizes="(min-width: 768px) 42vw, 100vw"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
            <div>
              {p.role && (
                <span className="font-space-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "rgb(var(--shaft-muted))" }}>
                  {p.role}
                </span>
              )}
              <h3 className="mt-2 font-playfair text-[30px] font-black leading-tight md:text-[40px]" style={{ color: "rgb(var(--shaft-cream))" }}>
                {heading(p.name)}
              </h3>
              <p className="mt-3 max-w-lg text-[16px] leading-relaxed" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
                {p.summary}
              </p>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold underline-offset-4 group-hover:underline" style={{ color: "rgb(var(--shaft-crimson-text))" }}>
                {isExternal(p.url) ? `Visit ${p.display}` : `See ${p.name}`}
                {isExternal(p.url) && <span aria-hidden="true">↗</span>}
              </span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

const STATUS_KEY: Record<LabStatus, string> = {
  live: "archive.labLive",
  oss: "archive.labOss",
  private: "archive.labPrivateTag",
};

/** The lab: a plain list. Name, one line on what it does, where to see it. */
function Lab() {
  const { t } = useTranslation();
  const muted = { color: "rgb(var(--shaft-muted))" };

  return (
    <div className="mt-20 px-5 md:mt-24 md:px-14 lg:px-20">
      <h3 className="font-playfair text-[28px] font-black tracking-tight md:text-[36px]" style={{ color: "rgb(var(--shaft-cream))" }}>
        {t("archive.labTitle")}
      </h3>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
        {t("archive.labSub")}
      </p>

      <ul className="mt-8 border-t" style={{ borderColor: "rgb(var(--shaft-border))" }} aria-label={t("archive.labTitle")}>
        {LAB.map((item) => {
          const external = item.url ? isExternal(item.url) : false;
          return (
            <li
              key={item.name}
              className="grid gap-x-8 gap-y-1 border-b py-5 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] md:items-baseline"
              style={{ borderColor: "rgb(var(--shaft-border))" }}
            >
              <span className="font-playfair text-[22px] font-black" style={{ color: "rgb(var(--shaft-cream))" }}>
                {item.name}
              </span>
              <span className="text-[15px] leading-relaxed" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
                {item.summary}
                <span className="ml-2 font-space-mono text-[10px] uppercase tracking-[0.14em]" style={muted}>
                  {item.stack.join(", ")}
                </span>
              </span>
              {item.url ? (
                <a
                  href={item.url}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  {...track("lab-open", { project: item.name })}
                  className="inline-flex min-h-11 items-center text-[14px] underline underline-offset-4 transition-colors hover:text-[rgb(var(--shaft-cream))]"
                  style={muted}
                >
                  {t(STATUS_KEY[item.status])}
                </a>
              ) : (
                <a
                  href="#shaft-call"
                  {...track("lab-demo-request", { project: item.name })}
                  className="inline-flex min-h-11 items-center text-[14px] underline underline-offset-4 transition-colors hover:text-[rgb(var(--shaft-cream))]"
                  style={muted}
                >
                  {t("archive.labDemo")}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-6">
        <Link
          href={routes.studio.lab}
          className="inline-flex min-h-11 items-center text-[14px] underline underline-offset-4 transition-colors hover:text-[rgb(var(--shaft-cream))]"
          style={muted}
        >
          {t("archive.labMore")}
        </Link>
      </div>
    </div>
  );
}

export default function ShaftArchive() {
  const { t } = useTranslation();

  return (
    <section
      id="shaft-archive"
      className="relative scroll-mt-20 pt-20 pb-16 md:pt-28 md:pb-24"
      style={{ backgroundColor: "rgb(var(--shaft-bg))" }}
    >
      <div className="px-6 md:px-14 lg:px-20">

        <h2
          className="font-playfair font-black tracking-tight"
          style={{ color: "rgb(var(--shaft-cream))", fontSize: "clamp(36px, 5vw, 64px)" }}
        >
          <Accent text={t("archive.title")} />
        </h2>
        <p className="mt-3 max-w-xl text-[16px] leading-relaxed" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
          {t("archive.sub")}
        </p>
      </div>

      <WorkList />

      <Lab />
    </section>
  );
}
