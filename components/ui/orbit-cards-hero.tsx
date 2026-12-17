"use client";

// Adapted from the user-provided Orbit Cards Hero. The curved-panel geometry is
// retained; branding, assets, semantic layout, motion controls and mobile sizing
// are specific to Gumpli. All content and imagery are local.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import styles from "@/components/gumpli/gumpli.module.css";

const CSS = `
.gumpli-orbit-art{position:relative;height:calc(470px * var(--orbit-scale,1));overflow:hidden;isolation:isolate;pointer-events:none}
.gumpli-orbit-art .scene{position:absolute;left:50%;top:0;width:1440px;height:470px;margin-left:-720px;perspective:1980px;perspective-origin:720px 300px;transform:scale(var(--orbit-scale,1));transform-origin:50% 0}
.gumpli-orbit-art .world{position:absolute;inset:0;transform-style:preserve-3d}
.gumpli-orbit-art .mascot{position:absolute;left:551px;top:25px;width:338px;height:338px;max-width:none;border-radius:32%;transform:translateZ(0);mix-blend-mode:multiply}
.gumpli-orbit-art .ringwrap{position:absolute;left:720px;top:217px;width:0;height:0;transform-style:preserve-3d}
.gumpli-orbit-art .orb{position:absolute;left:0;top:0;transform-style:preserve-3d;transform:rotateX(15.7deg) rotateZ(-2.8deg)}
.gumpli-orbit-art .spin,.gumpli-orbit-art .pnl{position:absolute;left:0;top:0;transform-style:preserve-3d}
.gumpli-orbit-art .path{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px #ddd1ce;clip-path:inset(0 0 50% 0)}
.gumpli-orbit-art .st{position:absolute;overflow:hidden}
.gumpli-orbit-art .pn{position:absolute;left:0;top:0;border-radius:15px;overflow:hidden;background:linear-gradient(105deg,#fffaf5,#f8f2eb);box-shadow:inset 0 0 0 1px #ffffff,0 3px 8px #44203a0a}
.gumpli-orbit-art .pn.mint{background:linear-gradient(105deg,#e3f1dc,#f3faed)}
.gumpli-orbit-art .pn.lilac{background:linear-gradient(105deg,#e9e1f6,#f4eefc)}
.gumpli-orbit-art .pn.pink{background:linear-gradient(105deg,#ffdae7,#ffeff3)}
.gumpli-orbit-art .bk .pn{background:#eee8e2}
.gumpli-orbit-art .bk .ct{visibility:hidden}
.gumpli-orbit-art .pn i{position:absolute;left:17px;top:23px;font-style:normal;font-size:24px}
.gumpli-orbit-art .pn b{position:absolute;left:53px;top:20px;font-size:18px;font-weight:500;letter-spacing:-.025em;color:#382236;white-space:nowrap}
.gumpli-orbit-art .pn small{position:absolute;left:53px;top:46px;font-size:10px;color:#6e5d6b;white-space:nowrap}
.gumpli-orbit-art .float-card{position:absolute;padding:24px;width:190px;height:140px;background:#fffdf9;border:1px solid #e8e0d9;border-radius:22px;box-shadow:0 16px 45px -25px #59424b40;font-size:16px;line-height:1.35;letter-spacing:-.02em}
.gumpli-orbit-art .float-card small{display:block;font-size:12px;color:#766673;margin-top:9px}
.gumpli-orbit-art .float-card.left{left:115px;top:45px;transform:rotate(-7deg)}
.gumpli-orbit-art .float-card.right{right:115px;top:160px;transform:rotate(7deg);background:#eef3e7}
.gumpli-orbit-art .spark{position:absolute;font-size:33px;color:#9d547b;left:1150px;top:30px}
@media(max-width:700px){.gumpli-orbit-art{height:330px}.gumpli-orbit-art .scene{transform:scale(.66)}.gumpli-orbit-art .float-card,.gumpli-orbit-art .spark{display:none}}
`;

type Panel = {
  angle: number; arc: number; y: number; height: number;
  theme: string; emoji: string; title: string; detail: string;
};
// Static, controlled strings only. These are illustrative sample clips.
const PANELS: Panel[] = [
  { angle: -18, arc: 34, y: -34, height: 84, theme: "mint", emoji: "↗", title: "That good link", detail: "Ready when you need it." },
  { angle: -5, arc: 30, y: 102, height: 76, theme: "lilac", emoji: "💬", title: "Everyday replies", detail: "A Pack for your go-to words." },
  { angle: 47, arc: 39, y: 44, height: 78, theme: "pink", emoji: "✦", title: "A little inspiration", detail: "Keep the things you love." },
  { angle: -58, arc: 28, y: 80, height: 90, theme: "pink", emoji: "#", title: "#F55DA8", detail: "Your next favourite colour." },
  { angle: -104, arc: 26, y: -30, height: 86, theme: "lilac", emoji: "✎", title: "A good thought", detail: "Find it again." },
  { angle: 112, arc: 26, y: 116, height: 80, theme: "mint", emoji: "⌘", title: "Your Quick Shelf", detail: "The useful stuff, closer." },
  { angle: 150, arc: 26, y: -30, height: 86, theme: "pink", emoji: "♡", title: "Good ideas", detail: "A little staying power." },
  { angle: 178, arc: 28, y: 70, height: 84, theme: "lilac", emoji: "↗", title: "For later", detail: "Saved in a Pack." },
  { angle: -150, arc: 26, y: 110, height: 80, theme: "mint", emoji: "✦", title: "Keep this one", detail: "Useful things belong here." },
];

export interface OrbitHeroProps {
  paused?: boolean;
  onWatchDemo: () => void;
  primaryHref: string;
}

export function OrbitHero({ paused = false, onWatchDemo, primaryHref }: OrbitHeroProps) {
  const art = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = art.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = art.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      el.style.setProperty("--orbit-scale", String(Math.min(1, entry.contentRect.width / 1440)));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const spin = spinRef.current;
    if (!spin) return;
    const R = 339, MAXSTEP = 3.4;
    spin.replaceChildren();
    const path = document.createElement("div");
    path.className = "path";
    path.style.cssText = `width:${2 * (R + 3)}px;height:${2 * (R + 3)}px;left:${-(R + 3)}px;top:${-(R + 3)}px;transform:translateY(-52px) rotateX(90deg)`;
    spin.parentElement?.insertBefore(path, spin);
    const panels = PANELS.map((panel) => {
      const { angle, arc, y, height, theme, emoji, title, detail } = panel;
      const n = Math.ceil(arc / MAXSTEP), d = arc / n, rad = Math.PI / 180;
      const width = R * arc * rad, slice = width / n;
      const chord = 2 * R * Math.sin(d * rad / 2) + 1.2;
      const el = document.createElement("div");
      el.className = "pnl";
      // A full card is sliced into strips and wrapped around a cylinder.
      el.innerHTML = Array.from({ length: n }, (_, i) => {
        const a = angle - arc / 2 + d * (i + .5);
        return `<div class="st" style="width:${chord}px;height:${height}px;left:${-chord / 2}px;top:${y - height / 2}px;transform:rotateY(${a}deg) translateZ(${R * Math.cos(d * rad / 2)}px)"><div style="position:absolute;top:0;left:${-(i * slice) - (chord - slice) / 2}px"><div class="pn ${theme}" style="width:${width}px;height:${height}px"><div class="ct"><i>${emoji}</i><b>${title}</b><small>${detail}</small></div></div></div></div>`;
      }).join("");
      spin.appendChild(el);
      return { el, angle };
    });
    const place = (angle: number) => {
      spin.style.transform = `rotateY(${angle}deg)`;
      panels.forEach((p) => p.el.classList.toggle("bk", Math.cos((p.angle + angle) * Math.PI / 180) < .02));
    };
    place(angleRef.current);
    let frame = 0, last = 0;
    const animate = (now: number) => {
      if (last) angleRef.current = (angleRef.current + Math.min(now - last, 50) / 1000 * 4) % 360;
      last = now;
      place(angleRef.current);
      frame = requestAnimationFrame(animate);
    };
    if (!paused && inView) frame = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(frame); path.remove(); spin.replaceChildren(); };
  }, [paused, inView]);

  return (
    <section className={styles.hero} aria-labelledby="gumpli-title">
      <p className={styles.eyebrow}><span className={styles.statusDot} /> A little staying power for your Mac</p>
      <h1 id="gumpli-title">Good stuff <em>sticks.</em></h1>
      <p className={styles.heroDescription}>That link. That line. That thing you just copied.<br className={styles.desktopBreak} /> Keep it close with a clipboard that feels like yours.</p>
      <div className={styles.heroActions}>
        <a href={primaryHref} className={styles.primaryButton}>Meet your new clipboard <ArrowRight size={17} /></a>
        <button type="button" className={styles.secondaryButton} onClick={onWatchDemo}><Play size={14} fill="currentColor" /> Watch the demo <span>25s</span></button>
      </div>
      <div ref={art} className="gumpli-orbit-art" aria-hidden="true">
        <style>{CSS}</style>
        <div className="scene"><div className="world">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mascot" src="/gumpli/icon.png" alt="" width={338} height={338} fetchPriority="high" />
          <div className="ringwrap"><div className="orb"><div className="spin" ref={spinRef} /></div></div>
        </div>
        <div className="float-card left">“Wait, where did<br />I copy that?”<small>You can stop asking.</small></div>
        <div className="float-card right"><span>💬</span><br />Everyday replies<small>One of your favourite Packs.</small></div>
        <span className="spark">✳</span>
        </div>
      </div>
      <p className={styles.heroFootnote}><span>Made for Mac</span><span>Personal by design</span><span>A lifetime offer in the making</span></p>
    </section>
  );
}
export default OrbitHero;
