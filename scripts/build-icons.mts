/**
 * Generates the site icons from the brand mark (src/lib/brand-mark.ts):
 *   src/app/icon.svg        - favicon for modern browsers (any size)
 *   src/app/icon.png        - 32x32 fallback
 *   src/app/apple-icon.png  - 180x180 for iOS home screens
 *   src/app/favicon.ico     - /favicon.ico for crawlers and older browsers
 *                             (a PNG wrapped in an ICO container)
 *
 *   npx tsx scripts/build-icons.mts
 *
 * Next.js App Router picks these up by filename convention and emits the
 * <link rel="icon"> tags automatically. The nav bar renders the same mark.
 */
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { BRAND_MARK_SVG } from "../src/lib/brand-mark.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appDir = join(__dirname, "..", "src", "app");

// The mark's artwork sits in y 8-37 of its 40x40 box; crop to a square
// around it so the favicon uses the full tile.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 4.6 36 36">
${BRAND_MARK_SVG}
</svg>
`;

writeFileSync(join(appDir, "icon.svg"), svg, "utf8");
const png32 = await sharp(Buffer.from(svg)).resize(32, 32).png().toBuffer();
writeFileSync(join(appDir, "icon.png"), png32);
await sharp(Buffer.from(svg)).resize(180, 180).png().toFile(join(appDir, "apple-icon.png"));

// ICO container around the 32px PNG: 6-byte header, one 16-byte directory entry, image data.
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // image count
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0); // width
entry.writeUInt8(32, 1); // height
entry.writeUInt8(0, 2); // palette
entry.writeUInt8(0, 3); // reserved
entry.writeUInt16LE(1, 4); // colour planes
entry.writeUInt16LE(32, 6); // bits per pixel
entry.writeUInt32LE(png32.length, 8); // image size
entry.writeUInt32LE(6 + 16, 12); // image offset
writeFileSync(join(appDir, "favicon.ico"), Buffer.concat([header, entry, png32]));

console.log("Wrote src/app/icon.svg, icon.png (32px), apple-icon.png (180px), favicon.ico");
