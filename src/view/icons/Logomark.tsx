import Svg, {type PathProps, type SvgProps} from 'react-native-svg'

import {usePalette} from '#/lib/hooks/usePalette'
import {FORK_MARK_VIEWBOX, ForkMark} from '#/fork/brand/mark'

const ratio = 1 // fork: square mark

export function Logomark({
  fill,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const pal = usePalette('default')
  // @ts-expect-error it's fiiiiine
  const size = parseInt(rest.width || 32)

  return (
    <Svg
      fill="none"
      viewBox={FORK_MARK_VIEWBOX}
      {...rest}
      width={size}
      height={Number(size) * ratio}>
      {/* fork: was the butterfly */}
      <ForkMark color={fill || pal.text.color} />
    </Svg>
  )
}
