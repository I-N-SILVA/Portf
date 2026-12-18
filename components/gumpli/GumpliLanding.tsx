"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, FolderHeart, Keyboard, LockKeyhole, Monitor, Pause, Play, Search, X } from "lucide-react";
import ParallaxStripSlider, { type Slide } from "@/components/ui/parallax-strip-slider";
import { FilmWipeIn, FilmWipeOut } from "@/components/shaft/FilmWipe";
import { submitEnquiry } from "@/app/enquiry-actions";
import { track } from "@/lib/analytics";
import styles from "./gumpli.module.css";

const slides: Slide[] = [
  { src: "/gumpli/search.png", chapter: "Find it", title: "Find a previous copy.", description: "Search History for copied text, links and images. Preview the result before you copy it again.", alt: "Gumpli History showing a search for Thanks, with a matching saved text clip." },
  { src: "/gumpli/pack.png", chapter: "Keep it", title: "Keep the clips you reuse.", description: "Collect reusable clips in Packs. Saved clips stay past ordinary history expiration.", alt: "The Everyday Pack in Gumpli, containing a frequently used reply." },
  { src: "/gumpli/personalize.png", chapter: "Make it yours", title: "Recognise your Packs at a glance.", description: "Give your Packs a colour, an emoji and a cover. Keep favourites close on your Quick Shelf.", alt: "Gumpli with a personalised lilac Everyday Pack and its favourite reply on the Quick Shelf." },
];
const themes = [
  { name: "Everyday", emoji: "💬", color: "#e9e1f6", text: "Your go-to words, together." },
  { name: "Good ideas", emoji: "✦", color: "#e5eddf", text: "A home for a little inspiration." },
  { name: "For later", emoji: "♡", color: "#ffdae7", text: "Keep it for your future self." },
];
const faqs = [
  { question: "Can I try Gumpli now?", answer: "Gumpli is in private Mac alpha. Ask for early access below and tell Ian which Mac you use. The current test build requires Apple Silicon and macOS 14 or later. A public, signed installer and checkout are still being prepared." },
  { question: "What happens when history expires?", answer: "Clips saved in a Pack are protected from ordinary history expiration. Removing a clip from one Pack removes that membership. Deleting a clip everywhere removes it from all Packs." },
  { question: "What does lifetime mean?", answer: "The planned offer is a one-time personal licence, with no subscription or expiry. It includes future personal app updates. Final licence terms, device limits and refund details will be published before sales open. No payment is collected on this page." },
  { question: "Does it work on iPhone and iPad?", answer: "The current alpha focuses on Mac. iPhone, iPad and personal sync are in development and are not being offered as finished features. On mobile, importing a clipboard and saving through the share sheet are deliberate actions, rather than continuous background capture." },
  { question: "What about privacy?", answer: "Local use is the starting point. Capture controls, app exclusions and retention settings help you decide what to keep. Review the settings before capturing sensitive information. The demo uses sample content, and this website never reads your clipboard." },
];

export default function GumpliLanding({ contactEmail }: { contactEmail: string }) {
  const [motionPaused, setMotionPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [theme, setTheme] = useState(0);
  const [alphaEmail, setAlphaEmail] = useState("");
  const [alphaMac, setAlphaMac] = useState("");
  const [alphaStatus, setAlphaStatus] = useState<"idle" | "sending" | "sent" | "invalid" | "throttled" | "unavailable">("idle");
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const emailHref = `mailto:${contactEmail}?subject=Gumpli%20early%20access&body=Hi%20Ian%2C%20I%E2%80%99d%20like%20to%20try%20Gumpli.%0A%0AMy%20Mac%20and%20macOS%20version%3A%20`;

  const submitAlpha = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = alphaEmail.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setAlphaStatus("invalid");
      return;
    }
    setAlphaStatus("sending");
    const macNote = alphaMac.trim();
    const result = await submitEnquiry({
      email,
      message: macNote ? `Gumpli alpha request (${macNote})` : "Gumpli alpha request",
      projectType: "Gumpli Early Access",
      ref: "gumpli",
    });
    if (result.ok) {
      setAlphaStatus("sent");
      setAlphaEmail("");
      setAlphaMac("");
    } else {
      setAlphaStatus(result.error);
    }
  };
  const paused = motionPaused || reducedMotion || hidden;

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
      <header className={styles.header}>
        <Link href="/gumpli" className={styles.wordmark} aria-label="Gumpli home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="" width={38} height={38} />gumpli<span>by Ian Silva</span>
        </Link>
        <nav aria-label="Gumpli navigation" className={styles.nav}><a href="#how-it-sticks">The app</a><a href="#your-gumpli">Make it yours</a><a href="#lifetime">Lifetime</a></nav>
        <div className={styles.headerActions}>
          <button type="button" className={styles.motionToggle} onClick={toggleMotion} aria-pressed={motionPaused} aria-label={reducedMotion ? "Reduced motion enabled by your device" : motionPaused ? "Resume page motion" : "Pause page motion"} disabled={reducedMotion} title={reducedMotion ? "Following your device’s Reduce Motion setting" : motionPaused ? "Resume motion" : "Pause motion"}>{paused ? <Play size={14} /> : <Pause size={14} />}<span>{reducedMotion ? "Reduced motion" : motionPaused ? "Motion paused" : "Motion on"}</span></button>
          <a className={styles.navCta} href="#early-access">Try the alpha</a>
        </div>
      </header>
      <main id="main">
        <section className={styles.hero} aria-labelledby="gumpli-title">
          <div className={styles.heroCopy}>
            <p className={styles.heroLabel}>Clipboard manager for Mac</p>
            <h1 id="gumpli-title">A clipboard<br />worth keeping.</h1>
            <p className={styles.heroDescription}>Find text, links and images you copied earlier. Save favourites in Packs so they stay beyond your history.</p>
            <div className={styles.heroActions}>
              <a className={styles.primaryButton} href="#early-access" {...track("gumpli-alpha-click", { location: "hero" })}>Ask for early access</a>
              <button type="button" className={styles.secondaryButton} onClick={() => setDemoOpen(true)} {...track("gumpli-demo-open")}><Play size={15} fill="currentColor" />Watch the demo <span>25 sec</span></button>
            </div>
            <p className={styles.heroFootnote}>Private alpha for Apple Silicon · macOS 14+ · Signed builds rolling out.</p>
          </div>
          <figure className={styles.heroProduct}>
            <div className={styles.heroCapture}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/gumpli/search.png" alt="The Gumpli Mac app, with searchable clipboard History and an Everyday Pack in the sidebar." width={2300} height={1480} fetchPriority="high" />
            </div>
            <figcaption>Gumpli on Mac. Actual alpha capture with sample content.</figcaption>
          </figure>
        </section>

        <section id="how-it-sticks" className={styles.walkthroughSection} aria-labelledby="walkthrough-title">
          <div className={styles.sectionHeading}>
            <div><h2 id="walkthrough-title">From copied once<br />to used every day.</h2></div>
            <p>Search History, save to a Pack,<br />and keep favourites on the Quick Shelf.</p>
          </div>
          <ParallaxStripSlider slides={slides} motionPaused={paused} />
          <p className={styles.sampleNote}><Monitor size={13} /> Actual Mac app captures, with sample content. Private alpha.</p>
        </section>

        <section id="your-gumpli" className={styles.personalSection} aria-labelledby="personal-title">
          <div className={styles.personalCopy}><h2 id="personal-title">Your replies.<br />Your links.<br />Your kind of organised.</h2><p>Packs are collections for the clips you reuse. Give each one a name, colour and emoji you recognise.</p><p>Save a reply, a useful address or a link you keep sending. Clips in Packs stay when ordinary history expires.</p><a href="/gumpli/everyday-replies.txt" download className={styles.textLink}>Download example replies</a></div>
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
          <div className={styles.lifetimeCopy}><h2 id="lifetime-title">One payment.<br />Keep using Gumpli.</h2><p>We’re preparing a lifetime personal licence. The alpha is available to test before sales open.</p><a href="#questions" className={styles.textLink}>Read the lifetime details</a></div>
          <div className={styles.priceCard}><span className={styles.priceLabel}>Planned launch offer</span><p className={styles.price}>$39<span>one time</span></p><p className={styles.regularPrice}>Expected regular price: $59 USD</p><ul><li><Check size={15} /> Your personal clipboard library</li><li><Check size={15} /> Packs and personalisation</li><li><Check size={15} /> Future personal app updates</li><li><Check size={15} /> No subscription or licence expiry</li></ul><a href="#early-access" className={styles.primaryButton}>Ask about the alpha</a><p className={styles.priceNote}>Sales aren’t open yet. Final terms before checkout.</p></div>
        </section>

        <section id="questions" className={styles.faqSection} aria-labelledby="faq-title"><div><h2 id="faq-title">Before you try it.</h2></div><div className={styles.faqList}>{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<ChevronDown size={18} /></summary><p>{faq.answer}</p></details>)}</div></section>

        <section id="early-access" className={styles.earlyAccess} aria-labelledby="access-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="Gumpli’s smiling pink mascot" width={110} height={110} loading="lazy" />
          <h2 id="access-title">Try it with your everyday copies.</h2>
          <p>Drop your email and Mac model below, and Ian will send you the next signed alpha build.</p>
          {alphaStatus === "sent" ? (
            <p className={styles.alphaFeedback} role="status">
              <Check size={16} /> You’re on the list — Ian will reply with your alpha invite soon.
            </p>
          ) : (
            <form className={styles.alphaForm} onSubmit={submitAlpha} noValidate>
              <label className={styles.srOnly} htmlFor="gumpli-alpha-email">Email address</label>
              <input
                id="gumpli-alpha-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@domain.com"
                value={alphaEmail}
                onChange={(e) => { setAlphaEmail(e.target.value); if (alphaStatus !== "idle") setAlphaStatus("idle"); }}
                disabled={alphaStatus === "sending"}
              />
              <label className={styles.srOnly} htmlFor="gumpli-alpha-mac">Mac model and macOS version (optional)</label>
              <input
                id="gumpli-alpha-mac"
                type="text"
                placeholder="Mac & macOS (optional, e.g. M2 Air, 15.2)"
                value={alphaMac}
                onChange={(e) => setAlphaMac(e.target.value)}
                disabled={alphaStatus === "sending"}
              />
              <button type="submit" className={styles.primaryButton} disabled={alphaStatus === "sending"} {...track("gumpli-alpha-click", { location: "inline-form" })}>
                {alphaStatus === "sending" ? "Sending…" : "Request alpha"}
              </button>
            </form>
          )}
          {alphaStatus === "invalid" && <p className={styles.alphaError} role="alert">Please enter a valid email address.</p>}
          {alphaStatus === "throttled" && <p className={styles.alphaError} role="alert">Already received a request from that email recently.</p>}
          {alphaStatus === "unavailable" && (
            <p className={styles.alphaError} role="alert">
              Inline signup is temporarily unavailable — <a href={emailHref} className={styles.textLink}>email Ian directly</a> instead.
            </p>
          )}
          <span className={styles.accessNote}>
            No payment required · Or <a href={emailHref} {...track("gumpli-alpha-click", { location: "footer-mailto" })}>open in your email app</a>.
          </span>
        </section>
      </main>
      <footer className={styles.footer}><Link href="/" className={styles.textLink}><ArrowLeft size={14} /> Back to Ian Silva</Link><span>Gumpli · Good stuff sticks.</span><a href="#questions">Privacy & questions</a></footer>

      <dialog ref={dialog} onKeyDown={containDemoFocus} className={styles.demoDialog} aria-labelledby="gumpli-demo-title" onClose={() => { video.current?.pause(); setDemoOpen(false); }} onClick={(event) => { if (event.target === event.currentTarget) closeDemo(); }}>
        <div className={styles.demoDialogInner}>
          <div className={styles.demoHeader}><div><h2 id="gumpli-demo-title">Gumpli in action.</h2><p>25 seconds. Mac alpha. Sample content. No audio.</p></div><button type="button" onClick={closeDemo} aria-label="Close demo" autoFocus><X size={22} /></button></div>
          {demoOpen && <video ref={video} controls playsInline preload="metadata" poster="/gumpli/demo-poster.png" aria-label="Gumpli walkthrough: find a clip, save it to a Pack, and personalise your library"><source src="/gumpli/demo.mp4" type="video/mp4" /><track kind="captions" src="/gumpli/demo.vtt" srcLang="en" label="English descriptions" default />Your browser cannot play this video. <a href="/gumpli/demo.mp4">Open the demo</a>.</video>}
          <p className={styles.demoTranscript}><Search size={14} /><span>Find a reply in History → Save to Everyday → Pin to Quick Shelf → Choose a Pack cover. <a href="/gumpli/demo-transcript.txt" download>Read the walkthrough</a></span></p>
        </div>
      </dialog>
    </div>
  );
}
