/*
 * Builds the app's color scales from one accent color.
 *
 * Upstream's blue scale is the template: every step keeps its relative
 * lightness and saturation, and only the color it is built around changes.
 * Worked out in OKLCH, where equal steps look equally far apart.
 */
import {
  createThemes,
  DEFAULT_PALETTE,
  DEFAULT_SUBDUED_PALETTE,
  type Palette,
} from '@bsky.app/alf'

export const UPSTREAM_BLUE = '#006AFF'
/** The same burgundy as the app icon. */
export const DEFAULT_ACCENT = '#A4083C'

export const ACCENT_PRESETS = [
  {key: 'burgundy', color: DEFAULT_ACCENT},
  {key: 'blue', color: UPSTREAM_BLUE},
  {key: 'teal', color: '#00806F'},
  {key: 'green', color: '#23803A'},
  {key: 'orange', color: '#C2500A'},
  {key: 'pink', color: '#D02A7F'},
  {key: 'purple', color: '#7A3FE0'},
  {key: 'gray', color: '#5B6470'},
] as const

const STEPS = [
  25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 975,
] as const
type Step = (typeof STEPS)[number]
type Scale = Record<Step, string>
type Lch = {l: number; c: number; h: number}
type Rgb = [number, number, number]

/** `#abc`, `abc` and `#aabbcc` all become `#AABBCC`; anything else is null. */
export function parseHex(value: string | undefined): string | null {
  const hex = (value ?? '').trim().replace(/^#/, '')
  if (/^[\da-f]{6}$/i.test(hex)) return `#${hex.toUpperCase()}`
  if (/^[\da-f]{3}$/i.test(hex)) {
    return `#${[...hex].map(d => d + d).join('')}`.toUpperCase()
  }
  return null
}

function toLinear(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as Rgb
}

function fromLinear(rgb: Rgb): string {
  const hex = rgb.map(v => {
    const s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055
    return Math.round(Math.min(1, Math.max(0, s)) * 255)
      .toString(16)
      .padStart(2, '0')
  })
  return `#${hex.join('')}`.toUpperCase()
}

function hexToLch(hex: string): Lch {
  const [r, g, b] = toLinear(hex)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(x, y),
    h: Math.atan2(y, x),
  }
}

function lchToLinear({l, c, h}: Lch): Rgb {
  const x = c * Math.cos(h)
  const y = c * Math.sin(h)
  const L = (l + 0.3963377774 * x + 0.2158037573 * y) ** 3
  const M = (l - 0.1055613458 * x - 0.0638541728 * y) ** 3
  const S = (l - 0.0894841775 * x - 1.291485548 * y) ** 3
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ]
}

/** Screens can't show every OKLCH color, so desaturate until this one fits. */
function lchToHex(lch: Lch): string {
  let c = lch.c
  for (let i = 0; i < 60; i++) {
    const rgb = lchToLinear({...lch, c})
    if (rgb.every(v => v >= -0.0005 && v <= 1.0005)) return fromLinear(rgb)
    c *= 0.95
  }
  return fromLinear(lchToLinear({...lch, c: 0}))
}

function luminance(hex: string) {
  const [r, g, b] = toLinear(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Shifts lightness, keeping the hue, until the color stands out enough. */
function ensureContrast(hex: string, against: string, min: number) {
  const direction = luminance(against) > 0.18 ? -1 : 1
  const lch = hexToLch(hex)
  let result = hex
  while (contrast(result, against) < min && lch.l >= 0 && lch.l <= 1) {
    lch.l += direction * 0.005
    result = lchToHex(lch)
  }
  return result
}

function primaryOf(palette: Palette): Scale {
  return Object.fromEntries(
    STEPS.map(step => [step, palette[`primary_${step}`]]),
  ) as Scale
}

export function createScale(base: string, template: Scale): Scale {
  const target = hexToLch(base)
  const steps = STEPS.map(step => hexToLch(template[step]))
  const mid = steps[STEPS.indexOf(500)]
  const lightest = steps[0]
  const darkest = steps[steps.length - 1]
  return Object.fromEntries(
    STEPS.map((step, i) => {
      if (step === 500) return [step, base]
      const end = step < 500 ? lightest : darkest
      // 0 at the accent itself, 1 at the end of the scale.
      const distance = (steps[i].l - mid.l) / (end.l - mid.l)
      return [
        step,
        lchToHex({
          l: target.l + distance * (end.l - target.l),
          c: target.c * (steps[i].c / mid.c),
          h: target.h,
        }),
      ]
    }),
  ) as Scale
}

function withScale(
  palette: Palette,
  name: 'primary' | 'negative',
  scale: Scale,
): Palette {
  const colors = Object.fromEntries(
    STEPS.map(step => [`${name}_${step}`, scale[step]]),
  )
  return {...palette, ...colors}
}

/** Hue distance in degrees, or 180 for grays, which have no hue. */
function hueDistance(a: string, b: string) {
  const [x, y] = [hexToLch(a), hexToLch(b)]
  if (x.c < 0.04 || y.c < 0.04) return 180
  const diff = Math.abs(((x.h - y.h) * 180) / Math.PI) % 360
  return Math.min(diff, 360 - diff)
}

const WHITE = '#FFFFFF'
const BLACK = '#000000'
const WARNING_ORANGE = '#C8480C'

export function createForkThemes(accent: string) {
  const makePalette = (
    palette: Palette,
    background: string,
    minContrast: number,
  ) => {
    // Links and icons sit on the background, button labels sit on the accent.
    const base = ensureContrast(accent, background, minContrast)
    let next = withScale(
      palette,
      'primary',
      createScale(base, primaryOf(palette)),
    )
    // A red accent makes "Post" and "Delete" look alike. Move delete instead.
    if (hueDistance(accent, palette.negative_500) < 25) {
      next = withScale(
        next,
        'negative',
        createScale(
          ensureContrast(WARNING_ORANGE, background, minContrast),
          primaryOf(palette),
        ),
      )
    }
    return next
  }
  if (accent === UPSTREAM_BLUE) {
    return createThemes({
      defaultPalette: DEFAULT_PALETTE,
      subduedPalette: DEFAULT_SUBDUED_PALETTE,
    })
  }
  const {light} = createThemes({
    defaultPalette: makePalette(DEFAULT_PALETTE, WHITE, 4.5),
    subduedPalette: DEFAULT_SUBDUED_PALETTE,
  })
  const {dark, dim} = createThemes({
    defaultPalette: makePalette(DEFAULT_PALETTE, BLACK, 4.5),
    subduedPalette: makePalette(
      DEFAULT_SUBDUED_PALETTE,
      DEFAULT_SUBDUED_PALETTE.contrast_1000,
      4,
    ),
  })
  return {light, dark, dim}
}
