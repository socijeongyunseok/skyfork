#!/usr/bin/env node
/*
 * Generates the fork's own icon, splash and replacement illustrations.
 *
 * All artwork here is original (simple geometry drawn in SVG below), so the
 * fork does not ship Bluesky's marks or the commissioned illustrations listed
 * in ASSETS.md. Outputs go to fork/assets/ and are committed.
 *
 *   node fork/scripts/generate-assets.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'assets')
fs.mkdirSync(out, {recursive: true})

const GREEN = '#3A5A40'
const GREEN_DARK = '#1F3324'

// A three-tined fork over a small arc: "fork" of the app, nothing more.
function glyph(color, scale = 1) {
  const cx = 512
  const tines = [-130, 0, 130]
    .map(
      x =>
        `<rect x="${cx + x - 28}" y="230" width="56" height="260" rx="28" fill="${color}"/>`,
    )
    .join('')
  return `
    <g transform="translate(${(1 - scale) * 512} ${(1 - scale) * 512}) scale(${scale})">
      ${tines}
      <path d="M ${cx - 158} 470 Q ${cx - 158} 600 ${cx} 620 Q ${cx + 158} 600 ${cx + 158} 470"
            stroke="${color}" stroke-width="56" fill="none" stroke-linecap="round"/>
      <rect x="${cx - 32}" y="600" width="64" height="230" rx="32" fill="${color}"/>
    </g>`
}

const svg = (
  body,
  bg,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ''}
  ${body}
</svg>`

async function png(name, body, bg, size = 1024) {
  await sharp(Buffer.from(svg(body, bg)))
    .resize(size, size)
    .png()
    .toFile(path.join(out, name))
}

await png('icon.png', glyph('#FFFFFF', 1), GREEN)
// Adaptive icons crop to a circle/squircle: keep the glyph in the safe zone.
await png('adaptive-foreground.png', glyph('#FFFFFF', 0.62), null)
await png('adaptive-monochrome.png', glyph('#FFFFFF', 0.62), null)
await png('notification.png', glyph('#FFFFFF', 1), null, 96)
await png('splash-logo.png', glyph('#FFFFFF', 1), null, 306)

// Landing-screen illustrations: same file names and sizes as upstream's
// assets/illustrations/, so they can be dropped in at build time.
async function illustration(name, w, h, dark) {
  const sky = dark ? ['#0E1A12', GREEN_DARK] : ['#DDE8D5', '#A7C4A0']
  const hills = dark ? ['#2C4A33', '#1A2E1F'] : ['#6E9468', GREEN]
  const body = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/>
    </linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
    <path d="M0 ${h * 0.72} Q ${w * 0.3} ${h * 0.6} ${w * 0.55} ${h * 0.7} T ${w} ${h * 0.66} V ${h} H 0 Z" fill="${hills[0]}"/>
    <path d="M0 ${h * 0.82} Q ${w * 0.4} ${h * 0.74} ${w} ${h * 0.84} V ${h} H 0 Z" fill="${hills[1]}"/>
  </svg>`
  await sharp(Buffer.from(body))
    .webp({quality: 80})
    .toFile(path.join(out, 'illustrations', name))
}
fs.mkdirSync(path.join(out, 'illustrations'), {recursive: true})
await illustration('illustration-mobile.webp', 1414, 1704, false)
await illustration('illustration-mobile-safe.webp', 1414, 1250, false)
await illustration('illustration-mobile-dark.webp', 1414, 1704, true)
await illustration('illustration-mobile-dark-safe.webp', 1414, 1250, true)

console.log('fork assets written to', out)
