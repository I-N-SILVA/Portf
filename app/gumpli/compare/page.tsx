import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LegalShell, { legalStyles as styles } from "@/components/gumpli/LegalShell";
import { getGumpliPrice } from "@/lib/gumpli/pricing";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const price = getGumpliPrice();
  return {
    title: { absolute: "Gumpli vs Paste vs Maccy | Mac clipboard managers compared" },
    description: `An honest comparison of Mac clipboard managers: Gumpli (${price.display} once), Paste (subscription), Maccy (free, open source) and the clipboard history built into macOS 26.`,
    alternates: { canonical: "https://iamnsilva.me/gumpli/compare" },
  };
}

export default function GumpliComparePage() {
  const price = getGumpliPrice();
  return (
    <LegalShell
      current="/gumpli/compare"
      eyebrow="Compare"
      title={<>Gumpli vs Paste vs Maccy, <em>honestly.</em></>}
      lede="Every Mac clipboard manager remembers what you copied. Here’s how they differ on price and on what they’re for, so you can pick the right one, even if it isn’t ours."
      updated="19 December 2026. Prices change, so check each app’s own site."
    >
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col"></th>
              <th scope="col" className={styles.us}>Gumpli</th>
              <th scope="col">Paste</th>
              <th scope="col">Maccy</th>
              <th scope="col">macOS 26 built-in</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Price</th>
              <td className={styles.us}><strong>{price.display} once</strong>{price.isLaunch && <> ({price.phaseName.toLowerCase()} until {price.launchEndsLabel})</>}</td>
              <td>About $30 a year, or a pricier lifetime option</td>
              <td>Free and open source; paid on the App Store</td>
              <td>Free</td>
            </tr>
            <tr>
              <th scope="row">Model</th>
              <td className={styles.us}>Lifetime licence, all future personal updates</td>
              <td>Subscription (also in Setapp)</td>
              <td>Open source (MIT)</td>
              <td>Part of Spotlight</td>
            </tr>
            <tr>
              <th scope="row">Keep things for good</th>
              <td className={styles.us}>Packs: saved clips survive history clean-up</td>
              <td>Pinboards</td>
              <td>Pinned items</td>
              <td>Recent history</td>
            </tr>
            <tr>
              <th scope="row">Works on</th>
              <td className={styles.us}>Mac, macOS 14 or later. iPhone and iPad in development</td>
              <td>Mac, iPhone and iPad</td>
              <td>Mac</td>
              <td>Mac, macOS 26</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Which one should you pick?</h2>
      <ul>
        <li><strong>You just want to grab something you copied a few minutes ago:</strong> macOS 26’s built-in history or Maccy, both free. Honestly, start there.</li>
        <li><strong>You need your clipboard on your iPhone today:</strong> Paste. Gumpli’s mobile apps aren’t out yet.</li>
        <li><strong>You want a clipboard that keeps your go-to replies, links and snippets in tidy, good-looking Packs, and you’d rather pay once than every year:</strong> that’s what Gumpli is for.</li>
      </ul>

      <h2>Why one payment</h2>
      <p>
        A clipboard manager is something you use all day for years. Paying for it every year adds up: at Paste’s price that’s well over £20 a
        year, every year. Gumpli is {price.display} once, with updates included.
      </p>

      <Link href="/gumpli#lifetime" className={styles.cta}>
        Get Gumpli for {price.display} <ArrowRight size={16} />
      </Link>
    </LegalShell>
  );
}
