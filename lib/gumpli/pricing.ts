/**
 * Gumpli's price, in one place. Each phase ends on its own: at its `until`
 * the checkout, landing page and metadata move to the next price, with no
 * deploy needed (the pages revalidate every few minutes).
 *
 *   now  → New Year      £4.99  Christmas price (plus 50 free copies, see gift.ts)
 *   1 Jan → 31 Jan       £8.88  Launch price
 *   from 1 Feb           £29    Regular price
 */
export const GUMPLI_REGULAR_PRICE_PENCE = 2900;

interface Phase {
  /** Exclusive end. UK is on GMT in winter, so these are UK midnights. */
  until: Date;
  pence: number;
  name: string;
  endsLabel: string;
}

export const GUMPLI_PRICE_PHASES: Phase[] = [
  { until: new Date("2027-01-01T00:00:00Z"), pence: 499, name: "Christmas price", endsLabel: "New Year" },
  { until: new Date("2027-02-01T00:00:00Z"), pence: 888, name: "Launch price", endsLabel: "31 Jan" },
];

export interface GumpliPrice {
  pence: number;
  /** e.g. "£4.99" or "£29" */
  display: string;
  regularDisplay: string;
  /** True while a promotional phase runs. */
  isLaunch: boolean;
  /** "Christmas price", "Launch price" or "Lifetime licence". */
  phaseName: string;
  /** When the current phase ends, e.g. "New Year". Empty at the regular price. */
  launchEndsLabel: string;
  /** The price that follows this phase. */
  nextDisplay: string | null;
}

export function formatPence(pence: number): string {
  return pence % 100 === 0 ? `£${pence / 100}` : `£${(pence / 100).toFixed(2)}`;
}

export function getGumpliPrice(now: Date = new Date()): GumpliPrice {
  const index = GUMPLI_PRICE_PHASES.findIndex((p) => now.getTime() < p.until.getTime());
  const regularDisplay = formatPence(GUMPLI_REGULAR_PRICE_PENCE);
  if (index === -1) {
    return {
      pence: GUMPLI_REGULAR_PRICE_PENCE,
      display: regularDisplay,
      regularDisplay,
      isLaunch: false,
      phaseName: "Lifetime licence",
      launchEndsLabel: "",
      nextDisplay: null,
    };
  }
  const phase = GUMPLI_PRICE_PHASES[index];
  const next = GUMPLI_PRICE_PHASES[index + 1];
  return {
    pence: phase.pence,
    display: formatPence(phase.pence),
    regularDisplay,
    isLaunch: true,
    phaseName: phase.name,
    launchEndsLabel: phase.endsLabel,
    nextDisplay: formatPence(next ? next.pence : GUMPLI_REGULAR_PRICE_PENCE),
  };
}
