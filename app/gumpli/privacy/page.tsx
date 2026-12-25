import type { Metadata } from "next";
import LegalShell from "@/components/gumpli/LegalShell";
import { CLIENT_SITE } from "@/lib/client-content";

export const metadata: Metadata = {
  title: { absolute: "Gumpli privacy | Your clipboard stays yours" },
  description: "Gumpli has no analytics SDK, no ads and no developer clipboard server. What the app and this website do with data.",
  alternates: { canonical: "https://iamnsilva.me/gumpli/privacy" },
};

export default function GumpliPrivacyPage() {
  const email = CLIENT_SITE.EMAIL;
  return (
    <LegalShell
      current="/gumpli/privacy"
      eyebrow="Privacy"
      title={<>Your clipboard <em>stays yours.</em></>}
      lede="What the Gumpli app keeps, what this website and checkout collect, and who to ask."
      updated="25 December 2026"
    >
      <h2>The Mac app</h2>
      <ul>
        <li>Gumpli has <strong>no analytics SDK, no advertising and no developer-run clipboard server</strong>. Ian never sees what you copy.</li>
        <li>Your library is stored in the app’s data folder on your Mac with restrictive file permissions.</li>
        <li>Clipboard content is never sent to AI services.</li>
        <li>Capture skips concealed and temporary pasteboard types (the kind password managers use), respects the apps you exclude, and can be paused at any time. It can’t recognise every secret, so pause capture or exclude an app when you need to.</li>
        <li>Diagnostic reports are only created when you ask for one, and contain counts and your macOS version, not your clips.</li>
        <li>Gumpli is not a password vault, and deleting a clip is not forensic secure erasure: backups and exports you made can still hold old content.</li>
      </ul>

      <h2>This website and checkout</h2>
      <ul>
        <li><strong>Payments</strong> are handled by Stripe. Stripe receives your email and payment details. We receive your email, the amount and the order reference, never your card number.</li>
        <li><strong>Analytics</strong> on this site use Umami, which is cookieless and doesn’t track you across sites.</li>
        <li><strong>The download</strong> is served from Cloudflare. Your download link expires after 24 hours. To help us understand delivery and provide support, the website may keep a pseudonymous order reference, installer version, first and last download request times and a count of authorised download requests. We do not record your clipboard, device ID or email in this download log. The log does not tell us whether the app was installed or used.</li>
        <li>The website never reads your clipboard. The demo uses sample content.</li>
      </ul>

      <h2>Why we keep your email</h2>
      <p>
        To send your receipt, help with support and refunds, and let you know about important updates to software you paid for. We don’t sell or
        share it. Ask and we’ll delete it, apart from what we must keep for tax records.
      </p>

      <h2>Who to contact</h2>
      <p>
        Gumpli is made by Ian Silva in the UK, who is responsible for this data. Email <a href={`mailto:${email}?subject=Gumpli%20privacy`}>{email}</a>.
        You can also complain to the UK Information Commissioner’s Office (ico.org.uk).
      </p>
    </LegalShell>
  );
}
