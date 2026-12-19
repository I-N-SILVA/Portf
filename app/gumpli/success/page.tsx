import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, Download, ShieldCheck } from "lucide-react";
import { getStripe } from "@/lib/stripe/server";
import {
  GUMPLI_DMG_FILENAME,
  GUMPLI_DMG_SHA256,
  GUMPLI_VERSION,
  deriveGumpliLicenceCode,
  signGumpliDownloadToken,
} from "@/lib/gumpli/checkout";
import { CLIENT_SITE } from "@/lib/client-content";
import styles from "@/components/gumpli/gumpli.module.css";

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
        licenceCode = deriveGumpliLicenceCode(session.id);
        const token = signGumpliDownloadToken(session.id, customerEmail);
        downloadPath = `/api/gumpli/download?token=${encodeURIComponent(token)}`;
      }
    } catch {
      paid = false;
    }
  }

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#fbf7f2",
        color: "#221622",
        padding: "48px 24px",
        display: "grid",
        placeItems: "center",
      }}
    >
      <main
        style={{
          width: "100%",
          maxWidth: 640,
          background: "#fffaf4",
          border: "1px solid #e6dae0",
          borderRadius: 20,
          padding: "40px 36px",
        }}
      >
        <Link
          href="/gumpli"
          className={styles.textLink}
          style={{ marginBottom: 28 }}
        >
          <ArrowLeft size={14} /> Back to Gumpli
        </Link>

        {paid && downloadPath && licenceCode ? (
          <>
            <p
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13,
                color: "#6e8159",
                marginBottom: 12,
              }}
            >
              <Check size={16} /> Payment confirmed — Lifetime Personal Licence
              (£8.88)
            </p>
            <h1
              style={{
                fontSize: "clamp(32px, 4vw, 44px)",
                fontWeight: 500,
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
                marginBottom: 16,
              }}
            >
              You’re in. Gumpli {GUMPLI_VERSION} is ready.
            </h1>
            <p
              style={{
                fontSize: 15,
                lineHeight: 1.7,
                color: "#63565f",
                marginBottom: 24,
              }}
            >
              {customerEmail ? (
                <>
                  Receipt for <strong>{customerEmail}</strong>. Keep your
                  licence reference below for future updates and support.
                </>
              ) : (
                <>
                  Keep your licence reference below for future updates and
                  support.
                </>
              )}
            </p>

            <div
              style={{
                background: "#f1e7ec",
                border: "1px solid #e0d1dc",
                borderRadius: 12,
                padding: "16px 18px",
                marginBottom: 24,
              }}
            >
              <div style={{ fontSize: 12, color: "#63565f", marginBottom: 4 }}>
                Personal licence reference
              </div>
              <code
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                }}
              >
                {licenceCode}
              </code>
            </div>

            {dmgConfigured ? (
              <a
                href={downloadPath}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  background: "#221622",
                  color: "#fffaf4",
                  borderRadius: 100,
                  padding: "14px 24px",
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                <Download size={16} /> Download {GUMPLI_DMG_FILENAME}
              </a>
            ) : (
              <a
                href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                  `Gumpli ${GUMPLI_VERSION} download (${licenceCode})`,
                )}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  background: "#221622",
                  color: "#fffaf4",
                  borderRadius: 100,
                  padding: "14px 24px",
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                Email Ian with {licenceCode} for your installer
              </a>
            )}

            <div
              style={{
                marginTop: 28,
                paddingTop: 20,
                borderTop: "1px solid #e6dae0",
                fontSize: 13,
                lineHeight: 1.7,
                color: "#63565f",
              }}
            >
              <p
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "#221622",
                  marginBottom: 8,
                }}
              >
                <ShieldCheck size={15} /> Install steps (Notarized Universal
                Mac)
              </p>
              <p>
                Open <strong>{GUMPLI_DMG_FILENAME}</strong>, drag{" "}
                <strong>Gumpli</strong> into <strong>Applications</strong>,
                eject the disk image, then open Gumpli from Applications.
              </p>
              <p style={{ marginTop: 8, wordBreak: "break-all", fontSize: 11 }}>
                SHA-256: <code>{GUMPLI_DMG_SHA256}</code>
              </p>
              <p style={{ marginTop: 8 }}>
                Download link stays active for 24 hours. Need a fresh link?{" "}
                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                    `Gumpli download link (${licenceCode})`,
                  )}`}
                >
                  Email {contactEmail}
                </a>
                .
              </p>
            </div>
          </>
        ) : (
          <>
            <h1
              style={{
                fontSize: "clamp(28px, 4vw, 38px)",
                fontWeight: 500,
                letterSpacing: "-0.03em",
                lineHeight: 1.15,
                marginBottom: 14,
              }}
            >
              We couldn’t verify that checkout yet.
            </h1>
            <p
              style={{
                fontSize: 15,
                lineHeight: 1.7,
                color: "#63565f",
                marginBottom: 24,
              }}
            >
              If your card was just charged, refresh in a few seconds or email{" "}
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a> with your
              Stripe receipt.
            </p>
            <Link href="/gumpli#lifetime" className={styles.textLink}>
              Return to Gumpli pricing
            </Link>
          </>
        )}
      </main>
    </div>
  );
}
