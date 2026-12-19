import type { Metadata } from "next";
import Link from "next/link";
import LegalShell from "@/components/gumpli/LegalShell";
import { CLIENT_SITE } from "@/lib/client-content";

export const metadata: Metadata = {
  title: { absolute: "Gumpli licence | Lifetime personal licence" },
  description: "What your Gumpli lifetime personal licence covers: one payment, no subscription, all future personal updates.",
  alternates: { canonical: "https://iamnsilva.me/gumpli/licence" },
};

export default function GumpliLicencePage() {
  const email = CLIENT_SITE.EMAIL;
  return (
    <LegalShell
      current="/gumpli/licence"
      eyebrow="Licence"
      title={<>Pay once. <em>Keep it.</em></>}
      lede="The plain-English version of what you get when you buy Gumpli."
      updated="19 December 2026"
    >
      <h2>What you get</h2>
      <ul>
        <li>A <strong>lifetime personal licence</strong> for Gumpli on Mac. No subscription and no expiry.</li>
        <li><strong>All future personal updates</strong> to the Mac app at no extra cost.</li>
        <li>A licence reference (it looks like <code>GUMP-XXXX-XXXX-XXXX</code>) shown after checkout. Keep it for support and fresh download links.</li>
      </ul>

      <h2>How you can use it</h2>
      <ul>
        <li>It is for you, the person who bought it, on the Macs you personally use.</li>
        <li>Please don’t resell it, share the installer publicly or pass your licence on to someone else.</li>
        <li>Buying for a team? <a href={`mailto:${email}?subject=Gumpli%20for%20a%20team`}>Email Ian</a> and he’ll sort out a fair deal.</li>
      </ul>

      <h2>What “lifetime” means</h2>
      <p>
        Lifetime means the life of the Gumpli product. If Gumpli were ever discontinued, the version you have keeps working on your Mac, because the
        app runs locally and does not need a server to open.
      </p>

      <h2>What isn’t included yet</h2>
      <p>
        iPhone, iPad and personal sync are in development. They are not part of the current Mac download, and we won’t sell them as included until
        they are ready.
      </p>

      <h2>Open-source software</h2>
      <p>
        Gumpli builds on open-source software, including code released under the MIT licence. Those notices ship with the app and remain under
        their original licences.
      </p>

      <h2>Warranty</h2>
      <p>
        Gumpli is provided as is. Your rights as a consumer under UK law are not affected. If something doesn’t work, see the{" "}
        <Link href="/gumpli/refunds">refund policy</Link> or <a href={`mailto:${email}`}>email Ian</a>.
      </p>
    </LegalShell>
  );
}
