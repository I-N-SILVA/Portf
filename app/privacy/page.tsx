import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/lib/routes";
import { CLIENT_SITE } from "@/lib/client-content";

export const metadata: Metadata = {
  title: "Privacy | Ian N. Silva",
  description: "What this site and Ian's own tools collect, and what they don't.",
  alternates: { canonical: "https://iamnsilva.me/privacy" },
};

/** Plain privacy policy. Also the policy URL for Google sign-in on Ian's personal tools (Silva Footage). */
export default function Privacy() {
  return (
    <main className="shaft-fallback">
      <p className="shaft-fallback-eyebrow">Privacy</p>
      <h1 className="shaft-fallback-title">Short and honest.</h1>
      <div className="shaft-fallback-body" style={{ display: "grid", gap: "1rem" }}>
        <p>
          <strong>This website.</strong> If you send an enquiry or book a call, I get what you type
          (name, email, the message) so I can reply. I don&apos;t sell it, share it, or add you to a
          list you didn&apos;t ask for. Basic, anonymous page analytics may be used to see which pages
          get read.
        </p>
        <p>
          <strong>Silva Footage (Google Photos).</strong> A private tool I use for my own content. It
          asks Google for read-only access to the photos and videos I pick in Google&apos;s own picker,
          nothing else. Those files are copied to my own computer for editing. Nothing is shared,
          sold, or used to train AI models, and no Google data leaves my machine. Access can be
          removed any time at myaccount.google.com/permissions.
        </p>
        <p>
          <strong>Your rights.</strong> Ask me what I hold about you, or to delete it, and I will.
          Write to {CLIENT_SITE.EMAIL}.
        </p>
        <p>Last updated 20 December 2026.</p>
      </div>
      <div className="shaft-fallback-actions">
        <Link className="shaft-fallback-link" href={routes.home}>
          Back to the site
        </Link>
      </div>
    </main>
  );
}
