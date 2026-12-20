import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt =
  "Gumpli: Good stuff sticks. Clipboard history for Mac, beside the pink Gumpli mascot.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const card = await readFile(join(process.cwd(), "public/gumpli/social-card.png"));
  return new Response(new Uint8Array(card), {
    headers: { "Content-Type": contentType },
  });
}
