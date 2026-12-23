import {DEFAULT_PALETTE} from '@bsky.app/alf'

import {
  ACCENT_PRESETS,
  contrast,
  createForkThemes,
  parseHex,
  UPSTREAM_BLUE,
} from '../theme/palette'

const ACCENTS = [
  ...ACCENT_PRESETS.map(p => p.color),
  // Things people might type that are far too light, dark or loud as they are.
  '#FFFF00',
  '#FFFFFF',
  '#000000',
  '#87CEEB',
  '#00FF00',
]

describe('parseHex', () => {
  it('accepts the usual ways to write a color', () => {
    expect(parseHex('#a4083c')).toBe('#A4083C')
    expect(parseHex(' A4083C ')).toBe('#A4083C')
    expect(parseHex('#abc')).toBe('#AABBCC')
    expect(parseHex('red')).toBeNull()
    expect(parseHex('#a4083')).toBeNull()
    expect(parseHex(undefined)).toBeNull()
  })
})

describe('createForkThemes', () => {
  it.each(ACCENTS)('stays readable with %s', accent => {
    const {light, dark, dim} = createForkThemes(accent)
    for (const [theme, min] of [
      [light, 4.4],
      [dark, 4.4],
      [dim, 3.8],
    ] as const) {
      const {palette, atoms} = theme
      // Links and icons on the background.
      expect(
        contrast(atoms.text_link.color, palette.contrast_0),
      ).toBeGreaterThanOrEqual(min)
      expect(
        contrast(palette.primary_500, palette.contrast_0),
      ).toBeGreaterThanOrEqual(min)
    }
    // Labels on filled buttons.
    expect(contrast(light.palette.primary_500, '#FFFFFF')).toBeGreaterThan(4.4)
  })

  it.each(ACCENT_PRESETS.map(p => p.color))(
    'keeps button labels readable in the dark with %s',
    accent => {
      const {dark, dim} = createForkThemes(accent)
      for (const {palette} of [dark, dim]) {
        expect(contrast(palette.primary_500, '#FFFFFF')).toBeGreaterThan(3.7)
      }
    },
  )

  it('uses the preset colors as they are on white', () => {
    for (const {color} of ACCENT_PRESETS) {
      expect(createForkThemes(color).light.palette.primary_500).toBe(color)
    }
  })

  it('leaves the original blue theme alone', () => {
    expect(createForkThemes(UPSTREAM_BLUE).light.palette).toEqual(
      DEFAULT_PALETTE,
    )
  })

  it('gets steadily darker from 25 to 975', () => {
    const {palette} = createForkThemes('#A4083C').light
    const steps = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const
    const onWhite = steps.map(s => contrast(palette[`primary_${s}`], '#FFFFFF'))
    expect(onWhite).toEqual([...onWhite].sort((x, y) => x - y))
  })

  it('keeps delete apart from a red accent', () => {
    expect(createForkThemes('#A4083C').light.palette.negative_500).not.toBe(
      DEFAULT_PALETTE.negative_500,
    )
    expect(createForkThemes('#23803A').light.palette.negative_500).toBe(
      DEFAULT_PALETTE.negative_500,
    )
  })
})
