// Generates the icon set from the one brand source, src/design/brand-mark.svg
// (docs/v2/02-components.md, BrandMark; 05-performance.md, F8). Run after changing the mark:
//   node scripts/build-icons.mjs
// Uses sharp, which ships with Next.js as an optional dependency.
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const source = 'src/design/brand-mark.svg';
const svg = await readFile(source);
const render = (size) => sharp(svg, { density: 72 * Math.ceil(size / 32) * 2 }).resize(size, size);

// Browsers that support SVG favicons use this; Next emits the <link> from the file convention.
await copyFile(source, 'src/app/icon.svg');

// iOS ignores transparency and fills it with black; render on the mark's own black field with a
// margin so the rounded home-screen mask does not clip the rim.
const apple = await render(148).png().toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: '#000000' } })
  .composite([{ input: apple, left: 16, top: 16 }])
  .png({ compressionLevel: 9 })
  .toFile('src/app/apple-icon.png');

// favicon.ico for browsers and crawlers that only ask for /favicon.ico: 16, 32 and 48 px PNG frames.
const sizes = [16, 32, 48];
const frames = await Promise.all(
  sizes.map((s) => render(s).png({ compressionLevel: 9 }).toBuffer())
);
const header = Buffer.alloc(6 + 16 * frames.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach((frame, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(sizes[i] % 256, entry);
  header.writeUInt8(sizes[i] % 256, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(frame.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
});
await writeFile('src/app/favicon.ico', Buffer.concat([header, ...frames]));

// Raster logo for Organization JSON-LD (search engines want PNG/JPG). Kept at /logo.png.
await render(512).png({ compressionLevel: 9, palette: true }).toFile('public/logo.png');

console.log('icons written from', source);
