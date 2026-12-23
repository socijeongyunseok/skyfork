import Svg, {type PathProps, type SvgProps} from 'react-native-svg'

import {useTheme} from '#/alf'
import {FORK_LOCKUP_VIEWBOX, ForkLockup} from '#/fork/brand/mark'

const ratio = 17 / 64

export function LogomarkWithType({
  fill,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const t = useTheme()
  const size = parseInt(`${rest.width || 32}`)

  return (
    <Svg
      fill="none"
      viewBox={FORK_LOCKUP_VIEWBOX}
      {...rest}
      width={size}
      height={Number(size) * ratio}>
      <ForkLockup color={fill || t.atoms.text.color} /* fork */ />
    </Svg>
  )
}
