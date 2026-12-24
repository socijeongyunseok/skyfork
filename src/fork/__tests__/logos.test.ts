// oxlint-disable-next-line import/no-nodejs-modules -- reads the build config
import {existsSync, readFileSync} from 'node:fs'

import marks from '../brand/marks.json'
import {DEFAULT_LOGO, LOGOS} from '../prefs'

describe('logos', () => {
  it('has a drawing for every logo', () => {
    expect(Object.keys(marks).sort()).toEqual([...LOGOS].sort())
  })

  it('declares a launcher icon for every logo but the default', () => {
    const config = readFileSync('fork/app-config.js', 'utf8')
    const list = /EXTRA_ICONS = \[([^\]]*)\]/.exec(config)?.[1] ?? ''
    const declared = [...list.matchAll(/'([^']+)'/g)].map(m => m[1])
    expect(declared.sort()).toEqual(
      LOGOS.filter(id => id !== DEFAULT_LOGO).sort(),
    )
    for (const id of declared) {
      expect(existsSync(`fork/assets/icons/${id}.png`)).toBe(true)
      expect(existsSync(`fork/assets/icons/${id}-foreground.png`)).toBe(true)
      expect(existsSync(`fork/assets/icons/${id}-splash.png`)).toBe(true)
    }
  })
})
