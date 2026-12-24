/*
 * The fork's own logos and name, in place of Bluesky's butterfly and wordmark,
 * which are trademarks and not covered by the source license (ASSETS.md §3).
 *
 * The shapes live in marks.json, which fork/scripts/make-icons.py also reads to
 * render the launcher icons.
 */
import {G, Path, type PathProps} from 'react-native-svg'

import {type LogoId, useLogo} from '../prefs'
import marks from './marks.json'

type Shape = {d: string; stroke?: number}

/** Square, so callers only need one size. */
export const FORK_MARK_VIEWBOX = '0 0 100 100'

/** The logo picked in settings, or a particular one. */
export function ForkMark({
  color,
  logo: fixedLogo,
}: {
  color: PathProps['fill']
  logo?: LogoId
}) {
  const [pickedLogo] = useLogo()
  const mark: {transform?: string; paths: Shape[]} =
    marks[fixedLogo ?? pickedLogo]
  return (
    <G transform={mark.transform}>
      {mark.paths.map(({d, stroke}) =>
        stroke ? (
          <Path
            key={d}
            d={d}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : (
          // Even-odd leaves the eyes open.
          <Path key={d} d={d} fill={color} fillRule="evenodd" />
        ),
      )}
    </G>
  )
}

/** "Skyfork" in Inter SemiBold (OFL), as an outline. */
export const FORK_WORDMARK_VIEWBOX = '-2.7 0 64 17'
export const FORK_WORDMARK_PATH =
  'M5.26 12.58C8.04 12.58 9.66 11.18 9.66 9.13C9.66 7.1 7.97 6.2 6.24 5.79L5.16 5.51C4.21 5.28 3.17 4.88 3.17 3.91C3.17 3.03 3.97 2.38 5.28 2.38C6.54 2.38 7.38 2.95 7.48 3.95H9.51C9.45 2 7.8 0.6 5.31 0.6C2.88 0.6 1.06 1.98 1.06 4.03C1.06 5.67 2.21 6.66 4.16 7.16L5.48 7.5C6.73 7.83 7.58 8.21 7.58 9.12C7.58 10.12 6.62 10.8 5.24 10.8C3.93 10.8 2.89 10.2 2.8 8.98H0.74C0.84 11.28 2.55 12.58 5.26 12.58ZM11.23 12.4H13.27V9.46L14.02 8.66L16.71 12.4H19.15L15.56 7.44L18.95 3.67H16.56L13.41 7.19H13.27V0.76H11.23ZM20.01 15.52C20.28 15.63 20.79 15.73 21.37 15.73C22.95 15.73 23.84 14.92 24.38 13.53L28.12 3.67H25.98L24.33 8.42C24.07 9.17 23.88 9.92 23.68 10.69C23.51 9.92 23.34 9.17 23.09 8.42L21.49 3.67H19.32L22.62 12.43L22.49 12.99C22.28 13.99 21.64 14.24 20.73 13.99L20.48 13.93ZM33.85 3.67H31.96V2.99C31.96 2.3 32.26 1.91 33.02 1.91C33.36 1.91 33.62 1.98 33.8 2.03L34.21 0.45C33.95 0.36 33.37 0.21 32.65 0.21C31.15 0.21 29.94 1.09 29.94 2.83V3.67H28.34V5.26H29.94V12.4H31.96V5.26H33.85ZM39.02 12.58C41.56 12.58 43.2 10.77 43.2 8.08C43.2 5.36 41.56 3.56 39.02 3.56C36.47 3.56 34.84 5.36 34.84 8.08C34.84 10.77 36.47 12.58 39.02 12.58ZM39.02 10.93C37.6 10.93 36.91 9.67 36.91 8.07C36.91 6.46 37.6 5.2 39.02 5.2C40.44 5.2 41.13 6.46 41.13 8.07C41.13 9.67 40.44 10.93 39.02 10.93ZM44.72 12.4H46.75V7.26C46.75 6.15 47.59 5.37 48.72 5.37C49.08 5.37 49.51 5.42 49.68 5.47V3.6C49.48 3.57 49.16 3.55 48.94 3.55C47.94 3.55 47.09 4.12 46.78 5.13H46.69V3.67H44.72ZM50.82 12.4H52.85V9.46L53.6 8.66L56.3 12.4H58.73L55.15 7.44L58.53 3.67H56.15L53 7.19H52.85V0.76H50.82Z'

export const FORK_LOCKUP_VIEWBOX = '0 0 136 31'

/** Mark and name side by side. */
export function ForkLockup({color}: {color: PathProps['fill']}) {
  return (
    <>
      <G transform="scale(0.31)">
        <ForkMark color={color} />
      </G>
      <G transform="translate(33 2) scale(1.7)">
        <Path d={FORK_WORDMARK_PATH} fill={color} />
      </G>
    </>
  )
}
