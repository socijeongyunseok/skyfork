import {useMemo} from 'react'

import {useAccentColor} from '../prefs'
import {createForkThemes} from './palette'

/** Passed to the theme provider, so a new accent applies without a restart. */
export function useForkThemes() {
  const [accent] = useAccentColor()
  return useMemo(() => {
    const {light, dark, dim} = createForkThemes(accent)
    return {
      light,
      dark,
      dim,
      lightPalette: light.palette,
      darkPalette: dark.palette,
      dimPalette: dim.palette,
    }
  }, [accent])
}
