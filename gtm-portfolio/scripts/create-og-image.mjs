#!/usr/bin/env node
// Erzeugt die Vorschaukarte für geteilte Links (Open Graph):
// inhalte/public/images/og-image.png, 1200 × 630.
// Nach einer Markenänderung erneut ausführen:
//   cd gtm-portfolio && node scripts/create-og-image.mjs
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ZIEL = fileURLToPath(new URL('../../inhalte/public/images/og-image.png', import.meta.url));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f7f8fa" />
  <rect x="0" y="0" width="1200" height="12" fill="#244fcd" />
  <g transform="translate(920 214) scale(3.2)">
    <rect width="64" height="64" rx="16" fill="#214cd4" />
    <path fill="none" stroke="white" stroke-width="5" d="M15 45V20l10 14 10-14v25m7 0V20h6a8 8 0 0 1 0 16h-6" />
  </g>
  <text x="96" y="216" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="26" font-weight="600" letter-spacing="6" fill="#244fcd">PORTFOLIO · SALESOPS &amp; REVOPS</text>
  <text x="96" y="342" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="104" font-weight="700" letter-spacing="-3" fill="#202632">Marc Pönisch</text>
  <text x="96" y="420" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="34" fill="#626b79">B2B-Vertrieb · CRM · digitale Prozesse</text>
  <rect x="96" y="486" width="120" height="3" fill="#dfe3e9" />
  <text x="96" y="552" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="26" fill="#244fcd">marc-poenisch.de</text>
</svg>`;

mkdirSync(dirname(ZIEL), { recursive: true });
await sharp(Buffer.from(svg)).png().toFile(ZIEL);
console.log(`geschrieben: ${ZIEL}`);
