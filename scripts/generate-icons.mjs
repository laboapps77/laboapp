/**
 * Genera les icones de Labo App a partir de `assets/icon-source.png`.
 * Ús: npm run icons
 *
 * La imatge original té fons transparent; es compon sobre blanc perquè el
 * logo (negre, blanc i vermell) es vegi bé a la PWA, als instal·ladors i a
 * les pantalles d'inici.
 */
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const source = resolve(root, 'assets', 'icon-source.png');

const BACKGROUND = { r: 255, g: 255, b: 255, alpha: 1 };

// Retalla el marge transparent del voltant per aprofitar millor cada mida.
const trimmed = await sharp(source)
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 })
  .png()
  .toBuffer();

async function renderIcon(size, padding) {
  const inner = Math.max(1, Math.round(size * (1 - padding * 2)));
  const logo = await sharp(trimmed)
    .resize(inner, inner, { fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  return sharp({
    create: { width: size, height: size, channels: 4, background: BACKGROUND },
  })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function writeIcon(relativePath, size, padding) {
  const target = resolve(root, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, await renderIcon(size, padding));
  console.log(`✓ ${relativePath} (${size}×${size})`);
}

/** Empaqueta PNG en un fitxer .ico (format suportat per Windows Vista+). */
function encodeIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  let offset = 6 + images.length * 16;

  for (const { size, png } of images) {
    const entry = Buffer.alloc(16);
    entry[0] = size >= 256 ? 0 : size;
    entry[1] = size >= 256 ? 0 : size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += png.length;
  }

  return Buffer.concat([header, ...entries, ...images.map((image) => image.png)]);
}

// PWA i pantalles d'inici.
const publicIcons = [
  ['public/icons/icon-192.png', 192, 0.08],
  ['public/icons/icon-512.png', 512, 0.08],
  ['public/icons/maskable-512.png', 512, 0.17],
  ['public/apple-touch-icon.png', 180, 0.08],
];

for (const [relativePath, size, padding] of publicIcons) {
  await writeIcon(relativePath, size, padding);
}

// Logo de Laboratori Musical per a la pantalla d'inici. Es deixa amb fons
// transparent perquè es mostra sobre una targeta clara.
const homeLogo = await sharp(trimmed)
  .resize(512, 512, { fit: 'inside', kernel: sharp.kernel.lanczos3 })
  .png()
  .toBuffer();
writeFileSync(resolve(root, 'public/laboratori-musical.png'), homeLogo);
console.log(`✓ public/laboratori-musical.png (transparent)`);

// Favicon per al navegador.
const faviconSizes = [16, 24, 32, 48, 64, 128, 256];
const faviconImages = [];
for (const size of faviconSizes) {
  faviconImages.push({ size, png: await renderIcon(size, 0.06) });
}
writeFileSync(resolve(root, 'public/favicon.ico'), encodeIco(faviconImages));
console.log(`✓ public/favicon.ico (${faviconSizes.join(', ')} px)`);

// Icona de l'instal·lador de Windows.
const windowsSizes = [16, 24, 32, 48, 64, 128, 256];
const windowsImages = [];
for (const size of windowsSizes) {
  windowsImages.push({ size, png: await renderIcon(size, 0.06) });
}
writeFileSync(
  resolve(root, 'installers/windows/laboapp.ico'),
  encodeIco(windowsImages),
);
console.log(`✓ installers/windows/laboapp.ico (${windowsSizes.join(', ')} px)`);

// Icones de l'APK d'Android.
const androidIcons = [
  ['mipmap-mdpi', 48],
  ['mipmap-hdpi', 72],
  ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144],
  ['mipmap-xxxhdpi', 192],
];

for (const [folder, size] of androidIcons) {
  await writeIcon(
    `installers/android/app/src/main/res/${folder}/ic_launcher.png`,
    size,
    0.1,
  );
}
