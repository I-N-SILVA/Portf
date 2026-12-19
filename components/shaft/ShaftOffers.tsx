"use client";

import Link from "next/link";
import { routes } from "@/lib/routes";

import { motion } from "framer-motion";
import { useTranslation } from "@/lib/i18n";
import Accent from "./Accent";
import { LANDING, MVP_TIERS } from "@/lib/offers";
import { BOOKING } from "@/lib/booking";
import { track } from "@/lib/analytics";
import { useSoundEffects } from "@/hooks/useSoundEffects";

function Mono({ children, color = "--shaft-muted" }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="font-space-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: `rgb(var(${color}))` }}>
      {children}
    </span>
  );
}

export default function ShaftOffers() {
  const { t } = useTranslation();
  const { playSound } = useSoundEffects();

  return (
    <section
      id="shaft-offers"
      className="relative scroll-mt-20 overflow-hidden py-20 md:py-28"
      style={{ backgroundColor: "rgb(var(--shaft-bg))" }}
    >

      <div className="relative z-10 px-6 md:px-16 lg:px-24">
        <h2
          className="font-playfair font-black leading-[0.95] tracking-tight max-w-[900px]"
          style={{ color: "rgb(var(--shaft-cream))", fontSize: "clamp(40px, 5.6vw, 84px)" }}
        >
          <Accent text={t("offers.title")} />
        </h2>
        <p className="mt-5 max-w-xl text-[17px] leading-relaxed" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
          {t("offers.subtitle")}
        </p>

        {/* Two offers side by side on the page background, split by one hairline. */}
        <div className="mt-14 grid border-t lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" style={{ borderColor: "rgb(var(--shaft-border))" }}>
          {/* ── MVP Sprint ── */}
          <div className="pt-10 lg:pr-14">
            <Mono>{t("mvp.own")}</Mono>
            <h3
              className="mt-4 font-playfair font-black leading-[0.9] tracking-tight"
              style={{ color: "rgb(var(--shaft-cream))", fontSize: "clamp(44px, 5vw, 76px)" }}
            >
              {t("mvp.name")}
            </h3>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
              {t("mvp.body")}
            </p>

            <dl className="mt-8 max-w-lg">
              {MVP_TIERS.map((x) => (
                <div key={x.id} className="flex items-baseline justify-between gap-6 border-b py-4" style={{ borderColor: "rgb(var(--shaft-border))" }}>
                  <dt className="text-[16px]" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
                    {t(`mvp.tier.${x.id}`)}
                    <span className="ml-3 font-space-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "rgb(var(--shaft-muted))" }}>
                      {x.window} {t("mvp.weeks")}
                    </span>
                  </dt>
                  <dd className="font-playfair text-[36px] font-black leading-none" style={{ color: "rgb(var(--shaft-cream))" }}>
                    {x.price}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[14px]" style={{ color: "rgb(var(--shaft-muted))" }}>
              {t("mvp.fixed")}
            </p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {Array.from({ length: MVP_TIERS[0].includes }, (_, k) => (
                <li key={k} className="flex gap-3 text-[15px] leading-snug" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
                  <span aria-hidden="true" style={{ color: "rgb(var(--shaft-muted))" }}>+</span>
                  {t(`mvp.inc.auth.${k + 1}`)}
                </li>
              ))}
            </ul>
            <p className="mt-6"><Mono>{t("mvp.everything")}</Mono></p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {Array.from({ length: MVP_TIERS[1].includes }, (_, k) => (
                <li key={k} className="flex gap-3 text-[15px] leading-snug" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
                  <span aria-hidden="true" style={{ color: "rgb(var(--shaft-muted))" }}>+</span>
                  {t(`mvp.inc.payments.${k + 1}`)}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a
                href={BOOKING.fitCall}
                {...track("book-call", { location: "offer-mvp" })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playSound("click")}
                className="inline-flex min-h-14 items-center justify-center px-8 py-5 text-[16px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgb(var(--shaft-cream))]"
                style={{ backgroundColor: "rgb(var(--shaft-crimson))", color: "#fff" }}
              >
                {t("mvp.cta")}
              </a>
              <Link
                href={routes.services.mvp}
                className="text-[14px] underline underline-offset-4 transition-colors hover:text-[rgb(var(--shaft-cream))]"
                style={{ color: "rgb(var(--shaft-muted))" }}
              >
                {t("offers.mvpMore")}
              </Link>
            </div>
          </div>

          {/* ── Landing page ── */}
          <div className="mt-14 border-t pt-10 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-14" style={{ borderColor: "rgb(var(--shaft-border))" }}>
            <Mono>{t("landing.from")} {LANDING.price}</Mono>
            <h3 className="mt-4 font-playfair text-[40px] font-black leading-none" style={{ color: "rgb(var(--shaft-cream))" }}>
              {t("landing.name")}
            </h3>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
              {t("landing.body")}
            </p>
            <ul className="mt-6 grid gap-3">
              {Array.from({ length: LANDING.includes }, (_, k) => (
                <li key={k} className="flex gap-3 text-[15px] leading-snug" style={{ color: "rgb(var(--shaft-cream-dim))" }}>
                  <span aria-hidden="true" style={{ color: "rgb(var(--shaft-muted))" }}>+</span>
                  {t(`landing.inc.${k + 1}`)}
                </li>
              ))}
            </ul>
            <a
              href={BOOKING.fitCall}
              {...track("book-call", { location: "offer-landing" })}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-flex min-h-12 items-center border px-6 py-3 text-[15px] font-semibold transition-colors duration-150 hover:bg-[rgb(var(--shaft-crimson))] hover:text-white"
              style={{ borderColor: "rgb(var(--shaft-crimson))", color: "rgb(var(--shaft-cream))" }}
            >
              {t("landing.cta")}
            </a>
          </div>
        </div>
        <p className="mt-4 text-[14px]" style={{ color: "rgb(var(--shaft-muted))" }}>
          {t("landing.note")}{" "}
          <Link href={routes.services.landing} className="underline underline-offset-4 transition-colors hover:text-[rgb(var(--shaft-cream))]">
            {t("offers.landingMore")}
          </Link>
        </p>

        <motion.blockquote
          className="mt-10 py-1"
        >
          <p className="font-playfair text-[20px] md:text-[24px] leading-snug" style={{ color: "rgb(var(--shaft-cream))" }}>
            “I am really happy with the webpage, it exceeded my expectations and was delivered in time. I highly recommend it if you want something that works and it’s efficient. I also appreciate the suggestions to my initial idea, that made the process really enjoyable and enriched.”
          </p>
          <footer className="mt-2 font-space-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: "rgb(var(--shaft-muted))" }}>
            Florentina, Heart Priestess, London. Landing page at{" "}
            <a
              href="https://florita.me"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 transition-colors hover:text-[rgb(var(--shaft-cream))]"
            >
              florita.me
            </a>
          </footer>
        </motion.blockquote>

      </div>
    </section>
  );
}
