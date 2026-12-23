import { describe, expect, it } from "vitest";
import { previewStoreRedirect } from "@/lib/gumpli/store-redirect";

const store = "https://iamnsilva.me/gumpli#lifetime";

describe("Gumpli preview store fallback", () => {
  it("allows the preview to hand off to the existing store", () => {
    expect(previewStoreRedirect(store, "https://portfolio.iamnsilva.workers.dev")).toBe(store);
  });
  it("never redirects production back to itself", () => {
    expect(previewStoreRedirect(store, "https://iamnsilva.me")).toBeUndefined();
  });
  it("falls back to normal checkout when no valid HTTPS store is configured", () => {
    for (const value of [undefined, "", "/gumpli", "http://iamnsilva.me/gumpli", "javascript:alert(1)"]) {
      expect(previewStoreRedirect(value, "https://portfolio.iamnsilva.workers.dev")).toBeUndefined();
    }
  });
});
