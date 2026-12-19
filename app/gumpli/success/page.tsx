import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, Cpu, Download, HardDrive, ShieldCheck } from "lucide-react";
import { getStripe } from "@/lib/stripe/server";
import {
  GUMPLI_DMG_FILENAME,
  GUMPLI_DMG_SHA256,
  GUMPLI_VERSION,
  deriveGumpliLicenceCode,
  signGumpliDownloadToken,
} from "@/lib/gumpli/checkout";
import { CLIENT_SITE } from "@/lib/client-content";
import CopyLicence from "./CopyLicence";
import styles from "./success.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Gumpli | Purchase confirmed" },
  robots: { index: false, follow: false },
};

export default async function GumpliSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  const contactEmail = CLIENT_SITE.EMAIL;

  let paid = false;
  let customerEmail: string | null = null;
  let downloadPath: string | null = null;
  let licenceCode: string | null = null;
  let isGift = false;
  const dmgConfigured = Boolean(process.env.GUMPLI_DMG_URL);

  if (sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      if (
        (session.payment_status === "paid" ||
          session.payment_status === "no_payment_required") &&
        session.metadata?.product === "gumpli-lifetime"
      ) {
        paid = true;
        customerEmail = session.customer_details?.email ?? null;
        isGift = session.amount_total === 0;
        licenceCode = deriveGumpliLicenceCode(session.id);
        const token = signGumpliDownloadToken(session.id, customerEmail);
        downloadPath = `/api/gumpli/download?token=${encodeURIComponent(token)}`;
      }
    } catch {
      paid = false;
    }
  }

  const supportHref = (subject: string) =>
    `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}`;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/gumpli" className={styles.wordmark} aria-label="Gumpli home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gumpli/icon.png" alt="" width={34} height={34} />
          Gumpli
        </Link>
        <Link href="/gumpli" className={styles.back}>
          <ArrowLeft size={14} /> Back to Gumpli
        </Link>
      </header>

      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="success-title">
          {paid && licenceCode ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.mascot} src="/gumpli/icon.png" alt="Gumpli’s pink mascot, smiling" width={76} height={76} />
              <p className={styles.status}>
                <Check size={14} strokeWidth={3} /> Payment confirmed
              </p>
              <h1 id="success-title" className={styles.title}>
                You’re in. <em>Good stuff sticks.</em>
              </h1>
              <p className={styles.lede}>
                {isGift ? "Merry Christmas, this one’s on Ian. Your" : "Your"} lifetime licence for Gumpli is ready
                {isGift ? (
                  "."
                ) : customerEmail ? (
                  <>
                    . A receipt is on its way to <strong>{customerEmail}</strong>.
                  </>
                ) : (
                  "."
                )}{" "}
                Keep the reference below for updates and support.
              </p>

              <div className={styles.ticket}>
                <div>
                  <div className={styles.ticketLabel}>Licence reference</div>
                  <code className={styles.code}>{licenceCode}</code>
                </div>
                <CopyLicence code={licenceCode} />
              </div>

              {dmgConfigured && downloadPath ? (
                <a href={downloadPath} className={styles.download}>
                  <Download size={18} /> Download Gumpli {GUMPLI_VERSION}
                </a>
              ) : (
                <a
                  href={supportHref(`Gumpli ${GUMPLI_VERSION} download (${licenceCode})`)}
                  className={styles.download}
                >
                  Email Ian for your installer
                </a>
              )}
              <p className={styles.meta}>
                <span><Cpu size={13} /> Universal: Apple Silicon &amp; Intel</span>
                <span><HardDrive size={13} /> macOS 14 or later</span>
                <span><ShieldCheck size={13} /> Notarized by Apple</span>
              </p>

              <ol className={styles.steps}>
                <li>
                  <div>
                    <h3>Open the download</h3>
                    <p>Double-click <strong>{GUMPLI_DMG_FILENAME}</strong> in your Downloads.</p>
                  </div>
                </li>
                <li>
                  <div>
                    <h3>Drag Gumpli into Applications</h3>
                    <p>Then eject the disk image. You can bin the .dmg afterwards.</p>
                  </div>
                </li>
                <li>
                  <div>
                    <h3>Open Gumpli and click Open</h3>
                    <p>
                      The first time, macOS confirms the app came from the internet and that{" "}
                      <strong>Apple checked it for malicious software</strong>. That’s the
                      notarization doing its job. Click <strong>Open</strong> once and it won’t ask again.
                    </p>
                  </div>
                </li>
              </ol>

              <div className={styles.fine}>
                <p>
                  Your download link works for 24 hours. Need a fresh one or a hand with setup?{" "}
                  <a href={supportHref(`Gumpli support (${licenceCode})`)}>Email Ian</a> with your licence reference.
                </p>
                <p>
                  SHA-256 <code>{GUMPLI_DMG_SHA256}</code>
                </p>
              </div>
            </>
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.mascot} src="/gumpli/icon.png" alt="Gumpli’s pink mascot" width={76} height={76} />
              <h1 id="success-title" className={styles.title}>
                We couldn’t verify that checkout <em>yet.</em>
              </h1>
              <p className={styles.lede}>
                If you were just charged, refresh in a few seconds. Still stuck?{" "}
                <a className={styles.secondary} href={`mailto:${contactEmail}`}>Email Ian</a> with your Stripe receipt and
                he’ll sort it.
              </p>
              <Link href="/gumpli#lifetime" className={styles.secondary}>
                <ArrowLeft size={14} /> Back to Gumpli pricing
              </Link>
            </>
          )}
        </section>
      </main>

      <footer className={styles.footer}>Gumpli · Good stuff sticks. Made by Ian Silva. · <Link href="/gumpli/licence">Licence</Link> · <Link href="/gumpli/refunds">14-day refunds</Link> · <Link href="/gumpli/privacy">Privacy</Link></footer>
    </div>
  );
}
