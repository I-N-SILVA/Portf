"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, Command, FolderHeart, Keyboard, LockKeyhole, Monitor, Pause, Play, Search, Sparkles, X } from "lucide-react";
import OrbitHero from "@/components/ui/orbit-cards-hero";
import EdgeBlurMarqueeHero from "@/components/ui/edge-blur-marquee-hero";
import ParallaxStripSlider, { type Slide } from "@/components/ui/parallax-strip-slider";
import styles from "./gumpli.module.css";

const slides: Slide[] = [
  { src: "/gumpli/search.png", chapter: "Find it", title: "Less searching. More finding.", description: "Search your history for that little thing you need again.", alt: "Gumpli History showing a search for Thanks, with a matching saved text clip." },
  { src: "/gumpli/pack.png", chapter: "Keep it", title: "The good ones get a Pack.", description: "Collect reusable clips in Packs. Saved clips stay past ordinary history expiration.", alt: "The Everyday Pack in Gumpli, containing a frequently used reply." },
  { src: "/gumpli/personalize.png", chapter: "Make it yours", title: "A little more you.", description: "Give your Packs a colour, an emoji and a cover. Keep favourites close on your Quick Shelf.", alt: "Gumpli with a personalised lilac Everyday Pack and its favourite reply on the Quick Shelf." },
];
const clipImages = [
  { src: "/gumpli/clip-reply.svg", alt: "An everyday reply" },
  { src: "/gumpli/clip-link.svg", alt: "A link worth returning to" },
  { src: "/gumpli/clip-color.svg", alt: "A favourite pink colour" },
  { src: "/gumpli/clip-note.svg", alt: "A good thought for later" },
  { src: "/gumpli/clip-address.svg", alt: "Details you reuse" },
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
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const emailHref = `mailto:${contactEmail}?subject=Gumpli%20early%20access&body=Hi%20Ian%2C%20I%E2%80%99d%20like%20to%20try%20Gumpli.%0A%0AMy%20Mac%20and%20macOS%20version%3A%20`;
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
      <header className={styles.header}>
        <Link href="/gumpli" className={styles.wordmark} aria-label="Gumpli home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="" width={38} height={38} />gumpli<span>by Ian Silva</span>
        </Link>
        <nav aria-label="Gumpli navigation" className={styles.nav}><a href="#how-it-sticks">How it sticks</a><a href="#your-gumpli">Make it yours</a><a href="#lifetime">Lifetime</a></nav>
        <div className={styles.headerActions}>
          <button type="button" className={styles.motionToggle} onClick={toggleMotion} aria-pressed={motionPaused} aria-label={reducedMotion ? "Reduced motion enabled by your device" : motionPaused ? "Resume page motion" : "Pause page motion"} disabled={reducedMotion} title={reducedMotion ? "Following your device’s Reduce Motion setting" : motionPaused ? "Resume motion" : "Pause motion"}>{paused ? <Play size={14} /> : <Pause size={14} />}<span>{reducedMotion ? "Reduced motion" : motionPaused ? "Motion paused" : "Motion on"}</span></button>
          <a className={styles.navCta} href="#early-access">Get early access <ArrowRight size={15} /></a>
        </div>
      </header>
      <main id="main">
        <OrbitHero paused={paused || demoOpen} onWatchDemo={() => setDemoOpen(true)} primaryHref="#how-it-sticks" />
        <div className={styles.introRule}><span>Less “where was it?”</span><ArrowDown size={16} /><span>More “there it is.”</span></div>

        <section id="how-it-sticks" className={styles.walkthroughSection} aria-labelledby="walkthrough-title">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>01 / A clipboard with staying power</p><h2 id="walkthrough-title">Copy. Keep. <em>Carry on.</em></h2></div>
            <p>For the things you copy once.<br /> And the things you reach for every day.</p>
          </div>
          <ParallaxStripSlider slides={slides} motionPaused={paused} />
          <p className={styles.sampleNote}><Monitor size={13} /> Actual Mac app captures, with sample content. Private alpha.</p>
        </section>

        <section className={styles.marqueeSection} aria-labelledby="marquee-title">
          <EdgeBlurMarqueeHero images={clipImages} rows={2} headline="Everyday things worth keeping" paused={paused || demoOpen} speed={18} directions={["rtl", "ltr"]} hoverPause
            cardWidth={310} cardHeight={217} phoneCardWidth={220} phoneCardHeight={154} cardGap={24} rowGap={28} radius={19}
            curve={32} depth={14} blur={8} stretch={30} smear={8} rainbow={0} wobble={0} sideFade={10} edgeFade={12} sharp={60}
            backdropWidth={48} backdropHeight={95} backdropSoftness={28} backdropOpacity={98} backdropBlur={8} background="#f6f0e8" backdropColor="#f6f0e8" buttonText="" className={styles.marquee}>
            <div className={styles.marqueeCopy}><span className={styles.tinyStar}>✳</span><p className={styles.eyebrow}>A home for the little things</p><h2 id="marquee-title">Useful today.<br /><em>Yours for later.</em></h2><p>Replies, links, colours, little sparks.<br />Keep your everyday in easy reach.</p></div>
          </EdgeBlurMarqueeHero>
          <p className={styles.marqueeHint}>Illustrative clips · Drag to explore, or focus and use ← →</p>
        </section>

        <section id="your-gumpli" className={styles.personalSection} aria-labelledby="personal-title">
          <div className={styles.personalCopy}><p className={styles.eyebrow}>02 / Make yourself at home</p><h2 id="personal-title">Very useful.<br /><em>Very you.</em></h2><p>A colour that clicks. An emoji that makes sense. A Pack for each little corner of your life.</p><p>Give your favourites a place on the Quick Shelf. Make your clipboard feel familiar, every time you open it.</p><a href="/gumpli/everyday-replies.txt" download className={styles.textLink}>Try a little Pack inspiration <ArrowRight size={16} /></a></div>
          <div className={styles.packPlayground}>
            <span className={styles.playgroundLabel}>A little preview. Pick a Pack.</span>
            <div className={styles.packPreview} style={{ background: themes[theme].color }}>
              <span className={styles.fold} /><span className={styles.packEmoji} aria-hidden="true">{themes[theme].emoji}</span>
              <div aria-live="polite" aria-atomic="true"><h3>{themes[theme].name}</h3><p>{themes[theme].text}</p></div>
              <span className={styles.packMembership}><FolderHeart size={14} /> Saved things stay.</span>
            </div>
            <div className={styles.packChoices} role="group" aria-label="Preview a Pack style">{themes.map((item, index) => <button type="button" key={item.name} onClick={() => setTheme(index)} aria-pressed={theme === index} style={{ "--pack-color": item.color } as React.CSSProperties}><span aria-hidden="true">{item.emoji}</span>{item.name}{theme === index && <Check size={13} />}</button>)}</div>
            <span className={styles.playgroundCaption}>Colours, covers and emoji. Your kind of organised.</span>
          </div>
        </section>

        <section className={styles.detailsSection} aria-labelledby="details-title">
          <div className={styles.detailsIntro}><p className={styles.eyebrow}>Small details. Better days.</p><h2 id="details-title">Out of your way.<br /><em>On your side.</em></h2></div>
          <div className={styles.detailsList}>
            <article><Keyboard size={22} /><div><h3>Stay in your flow</h3><p>Search, select and reuse with your keyboard. Keep the useful stuff a shortcut away.</p></div><span>01</span></article>
            <article><LockKeyhole size={22} /><div><h3>Your clipboard. Your call.</h3><p>Pause capture, exclude apps and choose how long your history stays.</p></div><span>02</span></article>
            <article><Sparkles size={22} /><div><h3>Made to feel at home</h3><p>A native Mac app with useful previews, thoughtful organisation and a personality of its own.</p></div><span>03</span></article>
          </div>
        </section>

        <section id="lifetime" className={styles.lifetimeSection} aria-labelledby="lifetime-title">
          <div className={styles.lifetimeCopy}><span className={styles.lifetimeStamp}><Command size={15} /> Yours to keep</span><p className={styles.eyebrow}>03 / A little less commitment</p><h2 id="lifetime-title">A clipboard that sticks.<br /><em>A subscription that doesn’t.</em></h2><p>One payment. Your personal Gumpli.<br />That’s the plan, and we’re building towards it.</p><a href="#questions" className={styles.textLink}>What lifetime will include <ArrowRight size={16} /></a></div>
          <div className={styles.priceCard}><span className={styles.priceLabel}>Planned launch offer</span><p className={styles.price}>$39<span>one time</span></p><p className={styles.regularPrice}>Expected regular price: $59 USD</p><ul><li><Check size={15} /> Your personal clipboard library</li><li><Check size={15} /> Packs and personalisation</li><li><Check size={15} /> Future personal app updates</li><li><Check size={15} /> No subscription or licence expiry</li></ul><a href="#early-access" className={styles.primaryButton}>Be part of the beginning <ArrowRight size={17} /></a><p className={styles.priceNote}>Sales aren’t open yet. Final terms before checkout.</p></div>
        </section>

        <section id="questions" className={styles.faqSection} aria-labelledby="faq-title"><div><p className={styles.eyebrow}>Before it sticks</p><h2 id="faq-title">A few good<br /> <em>questions.</em></h2></div><div className={styles.faqList}>{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<ChevronDown size={18} /></summary><p>{faq.answer}</p></details>)}</div></section>

        <section id="early-access" className={styles.earlyAccess} aria-labelledby="access-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="Gumpli’s smiling pink mascot" width={110} height={110} loading="lazy" />
          <p className={styles.eyebrow}>Good things start small</p><h2 id="access-title">Let’s make it <em>stick.</em></h2><p>Try the Mac alpha. Tell Ian what feels good,<br />what gets in the way, and what should come next.</p><a className={styles.primaryButton} href={emailHref}>Ask for early access <ArrowRight size={17} /></a><span className={styles.accessNote}>Opens your email app · A real conversation with the maker</span>
        </section>
      </main>
      <footer className={styles.footer}><Link href="/" className={styles.textLink}><ArrowLeft size={14} /> Back to Ian Silva</Link><span>Gumpli · Good stuff sticks.</span><a href="#questions">Privacy & questions <ArrowRight size={13} /></a></footer>

      <dialog ref={dialog} onKeyDown={containDemoFocus} className={styles.demoDialog} aria-labelledby="gumpli-demo-title" onClose={() => { video.current?.pause(); setDemoOpen(false); }} onClick={(event) => { if (event.target === event.currentTarget) closeDemo(); }}>
        <div className={styles.demoDialogInner}>
          <div className={styles.demoHeader}><div><h2 id="gumpli-demo-title">A little Gumpli in action.</h2><p>25 seconds · Mac preview · Sample content · No audio</p></div><button type="button" onClick={closeDemo} aria-label="Close demo" autoFocus><X size={22} /></button></div>
          {demoOpen && <video ref={video} controls playsInline preload="metadata" poster="/gumpli/demo-poster.png" aria-label="Gumpli walkthrough: find a clip, save it to a Pack, and personalise your library"><source src="/gumpli/demo.mp4" type="video/mp4" /><track kind="captions" src="/gumpli/demo.vtt" srcLang="en" label="English descriptions" default />Your browser cannot play this video. <a href="/gumpli/demo.mp4">Open the demo</a>.</video>}
          <p className={styles.demoTranscript}><Search size={14} /><span>Find a reply in History → Save to Everyday → Pin to Quick Shelf → Choose a Pack cover. <a href="/gumpli/demo-transcript.txt" download>Read the walkthrough</a></span></p>
        </div>
      </dialog>
    </div>
  );
}
