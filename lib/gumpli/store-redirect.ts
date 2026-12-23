/** The preview may send a buyer to the current store; production must never
 * send the buyer back to its own product page instead of starting checkout. */
export function previewStoreRedirect(value: string | undefined, origin: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.origin !== origin ? url.href : undefined;
  } catch {
    return undefined;
  }
}
