import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./legal.module.css";

const LINKS = [
  { href: "/gumpli/compare", label: "Compare" },
  { href: "/gumpli/licence", label: "Licence" },
  { href: "/gumpli/refunds", label: "Refunds" },
  { href: "/gumpli/privacy", label: "Privacy" },
];

/** Shared frame for Gumpli's compare, licence, refund and privacy pages. */
export default function LegalShell({
  current,
  eyebrow,
  title,
  lede,
  updated,
  children,
}: {
  current: string;
  eyebrow: string;
  title: ReactNode;
  lede: ReactNode;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/gumpli" className={styles.wordmark}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="" width={34} height={34} />
          Gumpli
        </Link>
        <nav className={styles.nav} aria-label="Gumpli pages">
          <Link href="/gumpli">The app</Link>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={l.href === current ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className={styles.main}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lede}>{lede}</p>
        {updated && <p className={styles.updated}>Last updated {updated}</p>}
        <div className={styles.body}>{children}</div>
      </main>
      <footer className={styles.footer}>
        <span>Gumpli · Good stuff sticks. Made by Ian Silva in the UK.</span>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </footer>
    </div>
  );
}

export { styles as legalStyles };
