import type { Metadata } from "next";
import LegalShell, { legalStyles as styles } from "@/components/gumpli/LegalShell";
import { CLIENT_SITE } from "@/lib/client-content";

export const metadata: Metadata = {
  title: { absolute: "Gumpli refunds | 14 days, no fuss" },
  description: "Not for you? Email within 14 days of buying Gumpli for a full refund.",
  alternates: { canonical: "https://iamnsilva.me/gumpli/refunds" },
};

export default function GumpliRefundsPage() {
  const email = CLIENT_SITE.EMAIL;
  return (
    <LegalShell
      current="/gumpli/refunds"
      eyebrow="Refunds"
      title={<>14 days. <em>No fuss.</em></>}
      lede="If Gumpli isn’t right for you, you get your money back."
      updated="19 December 2026"
    >
      <div className={styles.callout}>
        <p>
          Email <a href={`mailto:${email}?subject=Gumpli%20refund`}>{email}</a> within <strong>14 days</strong> of buying, with your licence
          reference or the email you used at checkout. You’ll get a full refund to your original payment method. No questions you have to answer.
        </p>
      </div>

      <h2>How long it takes</h2>
      <p>Refunds are issued through Stripe, usually within two working days. Your bank may take 5 to 10 days to show it.</p>

      <h2>After a refund</h2>
      <p>Please delete the app and the installer from your Mac.</p>

      <h2>After 14 days</h2>
      <p>
        If something is broken, email anyway. Ian will try to fix it first, and if it can’t be fixed you won’t be left paying for something that
        doesn’t work. Your statutory rights under UK consumer law always apply.
      </p>
    </LegalShell>
  );
}
