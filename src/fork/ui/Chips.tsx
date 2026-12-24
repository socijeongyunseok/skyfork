import {ScrollView} from 'react-native'

import {atoms as a} from '#/alf'
import {Button, ButtonIcon, ButtonText} from '#/components/Button'
import {type Props as SVGIconProps} from '#/components/icons/common'

export type Chip = {
  key: string
  label: string
  icon?: React.ComponentType<SVGIconProps>
  accessibilityLabel?: string
}

/** One horizontally scrolling row of choices. */
export function Chips({
  chips,
  selected,
  onSelect,
}: {
  chips: Chip[]
  selected: string
  onSelect: (key: string) => void
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={[a.flex_grow_0]}
      contentContainerStyle={[a.gap_xs, a.px_lg]}>
      {chips.map(chip => {
        const isSelected = chip.key === selected
        return (
          <Button
            key={chip.key}
            label={chip.accessibilityLabel ?? chip.label}
            accessibilityState={{selected: isSelected}}
            size="small"
            color={isSelected ? 'primary' : 'secondary'}
            onPress={() => onSelect(chip.key)}>
            {chip.icon && <ButtonIcon icon={chip.icon} />}
            <ButtonText>{chip.label}</ButtonText>
          </Button>
        )
      })}
    </ScrollView>
  )
}
