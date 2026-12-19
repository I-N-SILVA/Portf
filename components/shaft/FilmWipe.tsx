"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";

// Runs before paint on the client so the destination never flashes uncovered.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

const FLAG = "shaft-wipe";
const CLOSE_MS = 520;
const EASE = [0.76, 0, 0.24, 1] as const;
const INK = "#0e0c0d";

interface Destination {
  name: string;
  accent: string;
}

/** What the curtain says and which colour leads it, per destination. */
function destinationFor(pathname: string, link: HTMLAnchorElement | null): Destination {
  if (pathname.startsWith("/gumpli")) return { name: "Gumpli", accent: "#f65da8" };
  if (pathname === "/") return { name: "Ian N. Silva", accent: "#cc1122" };
  const label = link?.getAttribute("aria-label") || link?.textContent || "";
  const name = label.replace(/\s+/g, " ").trim().slice(0, 40) || "Loading";
  return { name, accent: "#cc1122" };
}

function Label({ name, phase }: { name: string; phase: "in" | "out" }) {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center gap-3"
      initial={{ opacity: phase === "in" ? 0 : 1, y: phase === "in" ? 14 : 0 }}
      animate={{ opacity: phase === "in" ? 1 : 0, y: phase === "in" ? 0 : -18 }}
      transition={{ duration: 0.32, ease: EASE, delay: phase === "in" ? 0.18 : 0 }}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: "rgb(255 255 255 / 0.45)" }}>
        {phase === "in" ? "Opening" : "Now showing"}
      </span>
      <span
        className="text-[clamp(40px,7vw,88px)] leading-none tracking-[-0.03em]"
        style={{ color: "#f6f1ea", fontFamily: "'Fraunces Variable', Georgia, serif", fontVariationSettings: '"SOFT" 50, "WONK" 1' }}
      >
        {name}
      </span>
    </motion.div>
  );
}

/**
 * Curtain between the landing and its inner pages.
 *
 * Out: an internal link click raises an accent strip with an ink curtain
 * right behind it, and names the destination, then navigates. In: the new
 * page mounts under the same curtain, which lifts off ink first, accent
 * last. External links, new-tab clicks, hash links and reduced motion skip it.
 */
export function FilmWipeOut() {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [closing, setClosing] = useState<Destination | null>(null);

  useEffect(() => {
    setClosing(null);
  }, [pathname]);

  useEffect(() => {
    if (reduceMotion) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname) return;
      e.preventDefault();
      const dest = destinationFor(url.pathname, a);
      setClosing(dest);
      try {
        sessionStorage.setItem(FLAG, JSON.stringify(dest));
      } catch {}
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), CLOSE_MS);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router, reduceMotion]);

  return (
    <AnimatePresence>
      {closing && (
        <div aria-hidden="true" className="fixed inset-0 z-[400] pointer-events-none">
          <motion.div
            className="absolute inset-0"
            style={{ backgroundColor: closing.accent }}
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 0.42, ease: EASE }}
          />
          <motion.div
            className="absolute inset-0"
            style={{ backgroundColor: INK }}
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 0.42, ease: EASE, delay: 0.08 }}
          >
            <Label name={closing.name} phase="in" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function FilmWipeIn() {
  const [dest, setDest] = useState<Destination | null>(null);

  useBeforePaint(() => {
    try {
      const raw = sessionStorage.getItem(FLAG);
      if (raw) {
        sessionStorage.removeItem(FLAG);
        // Snap to top while the curtain is closed so html.scroll-smooth
        // doesn't visibly scroll the incoming page as it lifts.
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        let parsed: Destination = { name: "", accent: "#cc1122" };
        try {
          parsed = { ...parsed, ...JSON.parse(raw) };
        } catch {}
        setDest(parsed);
      }
    } catch {}
  }, []);

  return (
    <AnimatePresence>
      {dest && (
        <div aria-hidden="true" className="fixed inset-0 z-[400] pointer-events-none">
          <motion.div
            className="absolute inset-0"
            style={{ backgroundColor: dest.accent }}
            initial={{ clipPath: "inset(0 0 0% 0)" }}
            animate={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
            onAnimationComplete={() => setDest(null)}
          />
          <motion.div
            className="absolute inset-0"
            style={{ backgroundColor: INK }}
            initial={{ clipPath: "inset(0 0 0% 0)" }}
            animate={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.22 }}
          >
            {dest.name && <Label name={dest.name} phase="out" />}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
