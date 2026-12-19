/**
 * Gumpli's price, in one place. The launch offer ends on its own: from
 * LAUNCH_ENDS_AT the checkout, the landing page and the metadata all show the
 * regular price, with no deploy needed (the landing page revalidates hourly).
 */
export const GUMPLI_LAUNCH_PRICE_PENCE = 888;
export const GUMPLI_REGULAR_PRICE_PENCE = 2900;
/** End of 31 Jan 2027 in the UK (GMT, so UTC). */
export const GUMPLI_LAUNCH_ENDS_AT = new Date("2027-02-01T00:00:00Z");
export const GUMPLI_LAUNCH_ENDS_LABEL = "31 Jan";

export interface GumpliPrice {
  pence: number;
  /** e.g. "£8.88" or "£29" */
  display: string;
  regularDisplay: string;
  isLaunch: boolean;
  launchEndsLabel: string;
}

export function formatPence(pence: number): string {
  return pence % 100 === 0 ? `£${pence / 100}` : `£${(pence / 100).toFixed(2)}`;
}

export function getGumpliPrice(now: Date = new Date()): GumpliPrice {
  const isLaunch = now.getTime() < GUMPLI_LAUNCH_ENDS_AT.getTime();
  const pence = isLaunch ? GUMPLI_LAUNCH_PRICE_PENCE : GUMPLI_REGULAR_PRICE_PENCE;
  return {
    pence,
    display: formatPence(pence),
    regularDisplay: formatPence(GUMPLI_REGULAR_PRICE_PENCE),
    isLaunch,
    launchEndsLabel: GUMPLI_LAUNCH_ENDS_LABEL,
  };
}
