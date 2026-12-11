/**
 * Construeix `LaboApp.app` sense necessitat de macOS.
 *
 * Genera l'estructura del paquet, l'Info.plist, el llançador i la icona
 * (`AppIcon.icns`), i deixa el resultat a `dist-installers/macos-stage/`.
 * El workflow de GitHub Actions el comprimeix en un `.zip` amb `zip`, que
 * conserva el permís d'execució del llançador.
 *
 *   node installers/macos/package.mjs
 *
 * El `.app` resultant és equivalent al que crea `build.sh`; només canvia el
 * format de distribució (`.zip` en lloc de `.dmg`).
 */
import sharp from 'sharp';
import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const staging = join(root, 'dist-installers', 'macos-stage');
const app = join(staging, 'LaboApp.app');
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const appUrl = 'https://laboapps77.github.io/laboapp/';
const sourceIcon = join(root, 'assets', 'icon-source.png');

rmSync(staging, { recursive: true, force: true });
mkdirSync(join(app, 'Contents', 'MacOS'), { recursive: true });
mkdirSync(join(app, 'Contents', 'Resources'), { recursive: true });

// --- Info.plist -------------------------------------------------------------
writeFileSync(
  join(app, 'Contents', 'Info.plist'),
  `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>ca</string>
  <key>CFBundleDisplayName</key>
  <string>Labo App</string>
  <key>CFBundleExecutable</key>
  <string>LaboApp</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundleIdentifier</key>
  <string>io.github.laboapps77.laboapp</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>LaboApp</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>${version}</string>
  <key>CFBundleVersion</key>
  <string>${version}</string>
  <key>LSApplicationCategoryType</key>
  <string>public.app-category.music</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>NSPrincipalClass</key>
  <string>NSApplication</string>
</dict>
</plist>
`,
);

writeFileSync(join(app, 'Contents', 'PkgInfo'), 'APPL????');

// --- Llançador --------------------------------------------------------------
const launcher = `#!/bin/bash
# Obre Labo App en una finestra d'aplicació, sense barra d'adreces.
URL="${appUrl}"

CANDIDATES=(
  "/Applications/Google Chrome.app"
  "$HOME/Applications/Google Chrome.app"
  "/Applications/Microsoft Edge.app"
  "$HOME/Applications/Microsoft Edge.app"
  "/Applications/Brave Browser.app"
  "$HOME/Applications/Brave Browser.app"
  "/Applications/Chromium.app"
  "$HOME/Applications/Chromium.app"
  "/Applications/Vivaldi.app"
  "$HOME/Applications/Vivaldi.app"
)

for app in "\${CANDIDATES[@]}"; do
  if [ -d "$app" ]; then
    open -n -a "$app" --args --app="$URL"
    exit 0
  fi
done

# Sense navegador compatible: obre'l al navegador predeterminat.
open "$URL"
`;

writeFileSync(join(app, 'Contents', 'MacOS', 'LaboApp'), launcher, { mode: 0o755 });
chmodSync(join(app, 'Contents', 'MacOS', 'LaboApp'), 0o755);

// --- Icona (.icns) ----------------------------------------------------------
// L'ICNS és un contenidor de PNG: capçalera + entrades tipus/mida/dades.
const ICNS_TYPES = [
  ['icp4', 16],
  ['icp5', 32],
  ['icp6', 64],
  ['ic07', 128],
  ['ic08', 256],
  ['ic09', 512],
  ['ic10', 1024],
  ['ic11', 32],
  ['ic12', 64],
  ['ic13', 256],
  ['ic14', 512],
];

const background = { r: 255, g: 255, b: 255, alpha: 1 };
const trimmed = await sharp(sourceIcon)
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 })
  .png()
  .toBuffer();

async function render(size) {
  const inner = Math.max(1, Math.round(size * 0.84));
  const logo = await sharp(trimmed)
    .resize(inner, inner, { fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  return sharp({
    create: { width: size, height: size, channels: 4, background },
  })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toBuffer();
}

const entries = [];
for (const [type, size] of ICNS_TYPES) {
  const png = await render(size);
  const header = Buffer.alloc(8);
  header.write(type, 0, 'ascii');
  header.writeUInt32BE(png.length + 8, 4);
  entries.push(Buffer.concat([header, png]));
}

const body = Buffer.concat(entries);
const icnsHeader = Buffer.alloc(8);
icnsHeader.write('icns', 0, 'ascii');
icnsHeader.writeUInt32BE(body.length + 8, 4);
writeFileSync(join(app, 'Contents', 'Resources', 'AppIcon.icns'), Buffer.concat([icnsHeader, body]));

// --- Nota d'instal·lació ----------------------------------------------------
writeFileSync(
  join(staging, 'Llegeix-me.txt'),
  `Labo App per a macOS
====================

1. Arrossega "LaboApp" a la carpeta Aplicacions.
2. La primera vegada, fes clic dret (o Control + clic) sobre LaboApp i tria
   "Obrir". Cal fer-ho perquè l'app no està signada amb un certificat d'Apple.

Si macOS diu que l'app està malmesa o no es pot obrir, obre Terminal i executa:

   xattr -dr com.apple.quarantine /Applications/LaboApp.app

L'app obre Labo App en una finestra pròpia amb Chrome, Edge, Brave o
Chromium. Si no en troba cap, l'obre amb el navegador predeterminat.

Adreça: ${appUrl}
L'aplicació s'actualitza sola des del web; no cal reinstal·lar-la.
`,
);

console.log(`Generat: ${app}`);
