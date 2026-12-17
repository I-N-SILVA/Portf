"use client";

// Adapted from the user-provided Parallax Strip Slider.
// Original credit: Hyperiux Vault, https://vault.hyperiux.com
// Keeps the directional strip reveal and zoom; adds native controls, focusable
// slide tabs, reduced motion, local assets and deterministic interruption.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "@/components/gumpli/gumpli.module.css";

export type Slide = { src: string; title: string; chapter: string; description: string; alt: string };
export interface ParallaxStripSliderProps {
  slides: Slide[];
  motionPaused?: boolean;
}

export default function ParallaxStripSlider({ slides, motionPaused = false }: ParallaxStripSliderProps) {
  const [current, setCurrent] = useState(0);
  const [requested, setRequested] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [incoming, setIncoming] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const strips = useRef<HTMLDivElement[]>([]);
  const zooms = useRef<HTMLDivElement[]>([]);
  const busy = useRef(false);
  const direction = useRef(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stripCount = 8;
  const active = slides[current];

  const goTo = useCallback((next: number) => {
    if (busy.current || next === current || next < 0 || next >= slides.length) return;
    direction.current = next > current ? 1 : -1;
    busy.current = true;
    setLoadError(false);
    setRequested(next);
  }, [current, slides.length]);

  // Decode the next capture before starting the reveal. Slow or failed assets
  // keep the current slide usable instead of wiping to a blank frame.
  useEffect(() => {
    if (requested === null) return;
    let alive = true;
    const image = new Image();
    image.src = slides[requested].src;
    image.decode().then(() => {
      if (!alive) return;
      setIncoming(requested);
      setRequested(null);
    }).catch(() => {
      if (!alive) return;
      busy.current = false;
      setRequested(null);
      setLoadError(true);
    });
    return () => { alive = false; };
  }, [requested, slides]);

  useLayoutEffect(() => {
    if (incoming === null) return;
    const settle = () => { setCurrent(incoming); setIncoming(null); busy.current = false; };
    if (motionPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      settle();
      return;
    }
    const context = gsap.context(() => {
      const pieces = direction.current > 0 ? [...strips.current] : [...strips.current].reverse();
      const timeline = gsap.timeline({ onComplete: settle });
      timeline.fromTo(pieces,
        { clipPath: direction.current > 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" },
        { clipPath: "inset(0 0% 0 0%)", duration: .42, stagger: .035, ease: "power3.out" }, 0);
      timeline.fromTo(zooms.current, { scale: 1.06 }, { scale: 1, duration: .7, ease: "power3.out" }, 0);
    }, root);
    return () => context.revert();
  }, [incoming, motionPaused]);

  if (!active) return null;
  return (
    <div ref={root} className={styles.walkthrough} aria-roledescription="carousel" aria-label="Gumpli walkthrough">
      <div className={styles.slideTabs} role="tablist" aria-label="Explore Gumpli">
        {slides.map((slide, index) => (
          <button key={slide.chapter} ref={(el) => { tabs.current[index] = el; }}
            id={`gumpli-step-${index}`} role="tab" type="button" aria-selected={current === index}
            aria-controls="gumpli-slide-panel" tabIndex={current === index ? 0 : -1}
            onClick={() => goTo(index)}
            onKeyDown={(event) => {
              let next: number | undefined;
              if (event.key === "ArrowRight") next = (index + 1) % slides.length;
              if (event.key === "ArrowLeft") next = (index - 1 + slides.length) % slides.length;
              if (event.key === "Home") next = 0;
              if (event.key === "End") next = slides.length - 1;
              if (next !== undefined) {
                event.preventDefault();
                if (!busy.current) { goTo(next); tabs.current[next]?.focus(); }
              }
            }}>
            <span>0{index + 1}</span>{slide.chapter}
          </button>
        ))}
      </div>
      <div id="gumpli-slide-panel" role="tabpanel" aria-labelledby={`gumpli-step-${current}`} aria-busy={incoming !== null || requested !== null}>
        <div className={styles.appFrame}>
          <div className={styles.windowBar} aria-hidden="true"><span /><span /><span /><p>Gumpli · A look inside</p></div>
          <div className={styles.screenshotViewport}>
            {/* Native captures are intentionally cropped to the library, below preview chrome. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={active.src} alt={active.alt} width={2300} height={1480} className={styles.screenshotImage} loading="lazy" />
            {incoming !== null && (
              <div className={styles.incomingSlide} aria-hidden="true">
                {Array.from({ length: stripCount }, (_, i) => (
                  <div key={i} ref={(el) => { if (el) strips.current[i] = el; }} className={styles.revealStrip}
                    style={{ left: `${i * 100 / stripCount}%`, width: `calc(${100 / stripCount}% + 1px)` }}>
                    <div className={styles.stripImagePlane} style={{ left: `-${i * 100}%`, width: `${stripCount * 100}%` }}>
                      <div ref={(el) => { if (el) zooms.current[i] = el; }} className={styles.stripZoom}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={slides[incoming].src} alt="" width={2300} height={1480} className={styles.screenshotImage} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className={styles.slideCaption}>
          <div aria-live="polite" aria-atomic="true"><h3>{active.title}</h3><p>{active.description}</p></div>
          <div className={styles.slideControls}>
            <span aria-hidden="true">0{current + 1} <i>/ 0{slides.length}</i></span>
            <button type="button" aria-label="Previous step" onClick={() => goTo((current - 1 + slides.length) % slides.length)}><ArrowLeft size={19} /></button>
            <button type="button" aria-label="Next step" onClick={() => goTo((current + 1) % slides.length)}><ArrowRight size={19} /></button>
          </div>
        </div>
      </div>
      <p className={styles.slideStatus} role="status">{loadError ? "This preview could not load. Try another step." : requested !== null ? "Loading preview…" : ""}</p>
    </div>
  );
}
