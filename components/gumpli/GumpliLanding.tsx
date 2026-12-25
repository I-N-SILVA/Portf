"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Check, ChevronDown, FolderHeart, Keyboard, LockKeyhole, Monitor, Pause, Play, Search, X } from "lucide-react";
import OrbitHero from "@/components/ui/orbit-cards-hero";
import ParallaxStripSlider, { type Slide } from "@/components/ui/parallax-strip-slider";
import { FilmWipeIn, FilmWipeOut } from "@/components/shaft/FilmWipe";
import { track } from "@/lib/analytics";
import type { GumpliPrice } from "@/lib/gumpli/pricing";
import { previewStoreRedirect } from "@/lib/gumpli/store-redirect";
import styles from "./gumpli.module.css";

const slides: Slide[] = [
  { src: "/gumpli/search.png", chapter: "Find it", title: "Find a previous copy.", description: "Search History for copied text, links and images. Preview the result before you copy it again.", alt: "Gumpli History showing a search for Thanks, with a matching saved text clip." },
  { src: "/gumpli/pack.png", chapter: "Keep it", title: "Keep the clips you reuse.", description: "Collect reusable clips in Packs. Saved clips stay past ordinary history expiration.", alt: "The Everyday Pack in Gumpli, containing a frequently used reply." },
  { src: "/gumpli/personalize.png", chapter: "Make it yours", title: "Recognise your Packs at a glance.", description: "Give your Packs a colour, an emoji and a cover. Keep favourites close on your Quick Shelf.", alt: "Gumpli with a personalised lilac Everyday Pack and its favourite reply on the Quick Shelf." },
];
const themes = [
  { name: "Everyday", emoji: "💬", color: "#e9e1f6", text: "Your go-to words, together." },
  { name: "Good ideas", emoji: "💡", color: "#e5eddf", text: "Ideas, quotes and links worth keeping." },
  { name: "For later", emoji: "♡", color: "#ffdae7", text: "Keep it for your future self." },
];
const buildFaqs = (price: GumpliPrice) => [
  { question: "Can I get Gumpli now?", answer: `Yes. Gumpli 0.1.7 is a universal Mac build (Apple Silicon and Intel, macOS 14 or later), signed with Developer ID and notarized by Apple. Complete the ${price.display} checkout above to get your personal licence reference and instant DMG download.` },
  { question: "What happens when history expires?", answer: "Clips saved in a Pack are protected from ordinary history expiration. Removing a clip from one Pack removes that membership. Deleting a clip everywhere removes it from all Packs." },
  { question: "What does lifetime mean?", answer: price.isLaunch ? `A single ${price.display} payment gives you a personal lifetime licence with no subscription or expiry, including all new personal updates. The ${price.phaseName.toLowerCase()} runs until ${price.launchEndsLabel}, then it's ${price.nextDisplay}. The regular price is ${price.regularDisplay}.` : `A single ${price.display} payment gives you a personal lifetime licence with no subscription or expiry, including all new personal updates.` },
  { question: "Does it work on iPhone and iPad?", answer: "The current release focuses on Mac. iPhone, iPad and personal sync are in development and are not yet included in the Mac download. On mobile, importing a clipboard and saving through the share sheet are deliberate actions, rather than continuous background capture." },
  { question: "What about privacy?", answer: "Local use is the starting point. Capture controls, app exclusions and retention settings help you decide what to keep. Review the settings before capturing sensitive information. The demo uses sample content, and this website never reads your clipboard." },
];

export interface GumpliGift { code: string; total: number; remaining: number | null; endsLabel: string }

export default function GumpliLanding({ contactEmail, price, gift = null }: { contactEmail: string; price: GumpliPrice; gift?: GumpliGift | null }) {
  const faqs = buildFaqs(price);
  const [motionPaused, setMotionPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [theme, setTheme] = useState(0);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const emailHref = `mailto:${contactEmail}?subject=Gumpli%20Mac%20support&body=Hi%20Ian%2C%20I%E2%80%99m%20getting%20in%20touch%20about%20Gumpli.%0A%0AMy%20Mac%20and%20macOS%20version%3A%20`;
  const paused = motionPaused || reducedMotion || hidden;

  const startCheckout = async (claimGift = false) => {
    const storeUrl = previewStoreRedirect(process.env.NEXT_PUBLIC_GUMPLI_STORE_URL, window.location.origin);
    const checkoutUrl = claimGift ? undefined : process.env.NEXT_PUBLIC_GUMPLI_CHECKOUT_URL;
    const directUrl = storeUrl || checkoutUrl;
    if (directUrl) {
      window.location.assign(directUrl);
      return;
    }
    setCheckoutLoading(true);
    setCheckoutError(null);
    try {
      const response = await fetch("/api/gumpli/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gift: claimGift }) });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setCheckoutError(data.error || "Unable to open checkout right now.");
        setCheckoutLoading(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setCheckoutError("Network error starting checkout. Please try again.");
      setCheckoutLoading(false);
    }
  };

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    const visibility = () => setHidden(document.hidden);
    update(); visibility();
    try { setMotionPaused(localStorage.getItem("gumpli:motion-paused") === "true"); } catch { /* Storage can be unavailable in private browsing. */ }
    query.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    return () => { query.removeEventListener("change", update); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  useEffect(() => {
    if (!demoOpen || !dialog.current) return;
    const element = dialog.current;
    element.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; if (element.open) element.close(); };
  }, [demoOpen]);

  const closeDemo = () => { video.current?.pause(); dialog.current?.close(); setDemoOpen(false); };
  // Webviews can send Shift+Tab from the first control to browser chrome.
  // Keep the modal's first/last stops explicit while leaving native media
  // controls free to manage their own internal keyboard navigation.
  const containDemoFocus = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const element = event.currentTarget;
    const stops = Array.from(element.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), video[controls], [tabindex="0"]'
    )).filter((item) => item.getClientRects().length > 0);
    const first = stops[0], last = stops[stops.length - 1];
    if (!first || !last) return;
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !element.contains(active))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (active === last || !element.contains(active))) {
      event.preventDefault(); first.focus();
    }
  };
  const toggleMotion = () => {
    const next = !motionPaused;
    setMotionPaused(next);
    try { localStorage.setItem("gumpli:motion-paused", String(next)); } catch { /* The control still works without storage. */ }
  };

  return (
    <div className={styles.page} data-motion-paused={paused}>
      <FilmWipeIn />
      <FilmWipeOut />
      {gift && (
        <a href="#lifetime" className={styles.giftRibbon} {...track("gumpli-gift-ribbon")}>
          <span aria-hidden="true">🎁</span>
          <span><strong>Christmas gift:</strong> the first {gift.total} people get Gumpli free with code <code>{gift.code}</code>{gift.remaining !== null && <> · <strong>{gift.remaining} left</strong></>}</span>
          <span className={styles.giftRibbonCta}>Claim yours</span>
        </a>
      )}
      <header className={styles.header}>
        <Link href="/gumpli" className={styles.wordmark} aria-label="Gumpli home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="" width={38} height={38} />gumpli<span>by Ian Silva</span>
        </Link>
        <nav aria-label="Gumpli navigation" className={styles.nav}><a href="#how-it-sticks">The app</a><a href="#your-gumpli">Make it yours</a><a href="#lifetime">Lifetime</a></nav>
        <div className={styles.headerActions}>
          <button type="button" className={styles.motionToggle} onClick={toggleMotion} aria-pressed={motionPaused} aria-label={reducedMotion ? "Reduced motion enabled by your device" : motionPaused ? "Resume page motion" : "Pause page motion"} disabled={reducedMotion} title={reducedMotion ? "Following your device’s Reduce Motion setting" : motionPaused ? "Resume motion" : "Pause motion"}>{paused ? <Play size={14} /> : <Pause size={14} />}<span>{reducedMotion ? "Reduced motion" : motionPaused ? "Motion paused" : "Motion on"}</span></button>
          <a className={styles.navCta} href="#lifetime">Get Gumpli — {price.display}</a>
        </div>
      </header>
      <main id="main">
        <OrbitHero paused={paused || demoOpen} onWatchDemo={() => setDemoOpen(true)} primaryHref="#lifetime" primaryLabel={`Get Gumpli for ${price.display}`} />
        <div className={styles.introRule}><span>Less “where was it?”</span><ArrowDown size={16} /><span>More “there it is.”</span></div>

        <section id="how-it-sticks" className={styles.walkthroughSection} aria-labelledby="walkthrough-title">
          <div className={styles.sectionHeading}>
            <div><h2 id="walkthrough-title">From copied once<br />to used every day.</h2></div>
            <p>Search History, save to a Pack,<br />and keep favourites on the Quick Shelf.</p>
          </div>
          <ParallaxStripSlider slides={slides} motionPaused={paused} />
          <p className={styles.sampleNote}><Monitor size={13} /> Actual Mac app captures, with sample content. Gumpli 0.1.7, signed and notarized by Apple.</p>
        </section>

        <section id="your-gumpli" className={styles.personalSection} aria-labelledby="personal-title">
          <div className={styles.personalCopy}><h2 id="personal-title">Packs for the replies and links you reuse.</h2><p>Packs are collections for the clips you reuse. Give each one a name, colour and emoji you recognise.</p><p>Save a reply, a useful address or a link you keep sending. Clips in Packs stay when ordinary history expires.</p><a href="/gumpli/everyday-replies.txt" download className={styles.textLink}>Download example replies</a></div>
          <div className={styles.packPlayground}>
            <span className={styles.playgroundLabel}>Try a Pack cover</span>
            <div className={styles.packPreview} style={{ background: themes[theme].color }}>
              <span className={styles.fold} /><span className={styles.packEmoji} aria-hidden="true">{themes[theme].emoji}</span>
              <div aria-live="polite" aria-atomic="true"><h3>{themes[theme].name}</h3><p>{themes[theme].text}</p></div>
              <span className={styles.packMembership}><FolderHeart size={14} /> Protected from history expiration</span>
            </div>
            <div className={styles.packChoices} role="group" aria-label="Preview a Pack style">{themes.map((item, index) => <button type="button" key={item.name} onClick={() => setTheme(index)} aria-pressed={theme === index} style={{ "--pack-color": item.color } as React.CSSProperties}><span aria-hidden="true">{item.emoji}</span>{item.name}{theme === index && <Check size={13} />}</button>)}</div>
            <span className={styles.playgroundCaption}>Website preview only. Your library stays in the app.</span>
          </div>
        </section>

        <section className={styles.detailsSection} aria-labelledby="details-title">
          <div className={styles.detailsIntro}><h2 id="details-title">Ready when<br />you need it.</h2></div>
          <div className={styles.detailsList}>
            <article><Keyboard size={22} /><div><h3>Use your keyboard</h3><p>Open the tray, search and select a clip without reaching for the mouse.</p></div></article>
            <article><LockKeyhole size={22} /><div><h3>Choose what gets kept</h3><p>Pause capture, exclude apps and set how long History stays. Start with a local library.</p></div></article>
            <article><Monitor size={22} /><div><h3>Preview before you reuse</h3><p>Inspect text, links and images in a native Mac window before copying them back.</p></div></article>
          </div>
        </section>

        <section id="lifetime" className={styles.lifetimeSection} aria-labelledby="lifetime-title">
          <div className={styles.lifetimeCopy}><h2 id="lifetime-title">One payment.<br />Keep using Gumpli.</h2><p>Lifetime personal licence — pay once and get all new updates as Gumpli grows.</p><a href="#questions" className={styles.textLink}>Read the lifetime details</a></div>
          <div className={styles.priceCard}><span className={styles.priceLabel}>{price.phaseName}</span><p className={styles.price}>{price.display}<span>one time</span></p>{price.isLaunch && <p className={styles.regularPrice}>Until {price.launchEndsLabel}, then {price.nextDisplay}. Regular price {price.regularDisplay}.</p>}<ul><li><Check size={15} /> Your personal clipboard library</li><li><Check size={15} /> Packs and personalisation</li><li><Check size={15} /> All future personal updates</li><li><Check size={15} /> No subscription or licence expiry</li></ul><button type="button" onClick={() => startCheckout(false)} disabled={checkoutLoading} className={styles.primaryButton} {...track("gumpli-checkout-click", { location: "price-card" })}>{checkoutLoading ? "Opening checkout…" : `Buy lifetime — ${price.display}`}</button>{gift && <button type="button" onClick={() => startCheckout(true)} disabled={checkoutLoading} className={styles.giftButton} {...track("gumpli-gift-claim", { location: "price-card" })}>🎁 Claim a free copy{gift.remaining !== null ? ` (${gift.remaining} of ${gift.total} left)` : ""}</button>}{checkoutError && <p className={styles.priceNote} role="alert" style={{ color: "#9c3d70" }}>{checkoutError}</p>}<p className={styles.priceNote}>Instant notarized Mac DMG download after checkout. <Link href="/gumpli/refunds">14-day refunds</Link>.</p></div>
        </section>

        <section id="questions" className={styles.faqSection} aria-labelledby="faq-title"><div><h2 id="faq-title">Before you try it.</h2></div><div className={styles.faqList}>{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<ChevronDown size={18} /></summary><p>{faq.answer}</p></details>)}</div></section>

        <section id="early-access" className={styles.earlyAccess} aria-labelledby="access-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="Gumpli’s smiling pink mascot" width={110} height={110} loading="lazy" />
          <h2 id="access-title">Need help or have a question?</h2><p>Email Ian with your Mac model and macOS version.<br />He’ll help you get sorted.</p><a className={styles.primaryButton} href={emailHref} {...track("gumpli-alpha-click", { location: "footer-cta" })}>Email Ian for support</a><span className={styles.accessNote}>Opens your email app.</span>
        </section>
      </main>
      <footer className={styles.footer}>
        <Link href="/" className={styles.textLink}><ArrowLeft size={14} /> Back to Ian Silva</Link>
        <span>Gumpli · Good stuff sticks.</span>
        <nav aria-label="Gumpli details" style={{ display: "flex", gap: 16, flexWrap: "wrap" }}><Link href="/gumpli/compare">Compare</Link><Link href="/gumpli/licence">Licence</Link><Link href="/gumpli/refunds">14-day refunds</Link><Link href="/gumpli/privacy">Privacy</Link></nav>
        <a href="https://openlaunch.co" target="_blank" rel="noopener" title="Featured on OpenLaunch · weekly product launches" className={styles.directoryBadge}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/openlaunch-badge.webp" alt="Featured on OpenLaunch" width={541} height={151} loading="lazy" />
        </a>
      </footer>

      <dialog ref={dialog} onKeyDown={containDemoFocus} className={styles.demoDialog} aria-labelledby="gumpli-demo-title" onClose={() => { video.current?.pause(); setDemoOpen(false); }} onClick={(event) => { if (event.target === event.currentTarget) closeDemo(); }}>
        <div className={styles.demoDialogInner}>
          <div className={styles.demoHeader}><div><h2 id="gumpli-demo-title">Gumpli in action.</h2><p>25 seconds. Sample content. No audio.</p></div><button type="button" onClick={closeDemo} aria-label="Close demo" autoFocus><X size={22} /></button></div>
          {demoOpen && <video ref={video} controls playsInline preload="metadata" poster="/gumpli/demo-poster.png" aria-label="Gumpli walkthrough: find a clip, save it to a Pack, and personalise your library"><source src="/gumpli/demo.mp4" type="video/mp4" /><track kind="captions" src="/gumpli/demo.vtt" srcLang="en" label="English descriptions" default />Your browser cannot play this video. <a href="/gumpli/demo.mp4">Open the demo</a>.</video>}
          <p className={styles.demoTranscript}><Search size={14} /><span>Find a reply in History → Save to Everyday → Pin to Quick Shelf → Choose a Pack cover. <a href="/gumpli/demo-transcript.txt" download>Read the walkthrough</a></span></p>
        </div>
      </dialog>
    </div>
  );
}
