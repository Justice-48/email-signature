// Builds the email-safe PNG assets for the signature into site/assets/.
// Email clients need raster images (Gmail and Outlook drop SVG), so every glyph
// comes from a version-pinned icon package and is rendered to PNG at 2x.
//   Social glyphs:  @fortawesome/fontawesome-free (icons CC BY 4.0)
//   Contact glyphs: lucide-static (ISC)
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'site', 'assets');

const BRAND_DARK = '#10462B';
const BRAND_LIGHT = '#44EB97';
const SCALE = 2;

const fa = (name) => require.resolve(`@fortawesome/fontawesome-free/svgs/brands/${name}.svg`);
const lucide = (name) => require.resolve(`lucide-static/icons/${name}.svg`);

const icons = [
  { file: 'x.png', src: fa('x-twitter'), shape: 'square', size: 24 },
  { file: 'instagram.png', src: fa('instagram'), shape: 'square', size: 24 },
  { file: 'linkedin.png', src: fa('linkedin-in'), shape: 'square', size: 24 },
  { file: 'tiktok.png', src: fa('tiktok'), shape: 'square', size: 24 },
  { file: 'phone.png', src: lucide('phone'), shape: 'circle', size: 22 },
  { file: 'email.png', src: lucide('mail'), shape: 'circle', size: 22 },
  { file: 'web.png', src: lucide('globe'), shape: 'circle', size: 22 },
];

// Pull the glyph's viewBox and inner markup so it can be nested inside a badge.
async function glyph(file) {
  const svg = (await readFile(file, 'utf8')).replace(/<!--[\s\S]*?-->/g, '');
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  const attrs = svg.match(/<svg([\s\S]*?)>/)?.[1] ?? '';
  const inner = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'));
  if (!viewBox) throw new Error(`No viewBox in ${file}`);
  // Keep the stroke styling from lucide's root element; drop sizing/class attributes.
  const keep = [...attrs.matchAll(/(fill|stroke|stroke-width|stroke-linecap|stroke-linejoin)="[^"]*"/g)]
    .map((m) => m[0])
    .join(' ');
  return { viewBox, inner, keep };
}

async function badge({ file, src, shape, size }) {
  const px = size * SCALE;
  const g = await glyph(src);
  const pad = Math.round(px * 0.24);
  const bg =
    shape === 'circle'
      ? `<circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}" fill="${BRAND_DARK}"/>`
      : `<rect width="${px}" height="${px}" rx="${Math.round(px * 0.22)}" fill="${BRAND_DARK}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" color="${BRAND_LIGHT}">
  ${bg}
  <svg x="${pad}" y="${pad}" width="${px - pad * 2}" height="${px - pad * 2}" viewBox="${g.viewBox}" ${g.keep}>${g.inner}</svg>
</svg>`;
  await sharp(Buffer.from(svg.replaceAll('currentColor', BRAND_LIGHT))).png().toFile(path.join(out, file));
}

async function logo() {
  const px = 120 * SCALE;
  const radius = Math.round(px * 0.08);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}"><rect width="${px}" height="${px}" rx="${radius}" fill="#fff"/></svg>`,
  );
  await sharp(path.join(root, 'src', 'logo-square.jpg'))
    .resize(px, px, { fit: 'cover' })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(out, 'logo.png'));
}

await mkdir(out, { recursive: true });
await Promise.all([logo(), ...icons.map(badge)]);
console.log(`Wrote ${icons.length + 1} assets to ${path.relative(root, out)}/`);
