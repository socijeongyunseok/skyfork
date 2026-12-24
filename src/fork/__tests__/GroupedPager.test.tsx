import {Pressable, Text, View} from 'react-native'
import {act, fireEvent, render, screen} from '@testing-library/react-native'

import {forkPrefs} from '../prefs'
import {GroupedPager} from '../profile/GroupedPager'
import {DEFAULT_LAYOUT, toggleSection} from '../profile/groups'

type PagerProps = {
  items: string[]
  forkMenus: boolean[]
  forkScrollResetKey: number
  initialPage: number
  onPageSelected: (i: number) => void
  onCurrentPageSelected: (i: number) => void
  children: ((params: object) => React.ReactNode)[]
}

let mockPager: PagerProps
const mockOpenMenu = jest.fn()

// Outside the factories: the compiler adds imports to components, which
// `jest.mock` doesn't allow.
function MockPager(props: PagerProps) {
  mockPager = props
  return props.children.map((child, i) => <View key={i}>{child({})}</View>)
}
function MockPass({children}: React.PropsWithChildren) {
  return <View>{children}</View>
}
function MockItem(props: {testID: string; onPress: () => void}) {
  return (
    <Pressable
      accessibilityRole="button"
      testID={props.testID}
      onPress={props.onPress}
    />
  )
}

jest.mock('#/view/com/pager/PagerWithHeader', () => ({
  get PagerWithHeader() {
    return MockPager
  },
}))
jest.mock('../i18n', () => ({
  useForkStrings: () => ({tabsEdit: 'Arrange tabs'}),
}))
jest.mock('#/components/Menu', () => ({
  useMenuControl: () => ({open: mockOpenMenu}),
  get Root() {
    return MockPass
  },
  get Outer() {
    return MockPass
  },
  get Group() {
    return MockPass
  },
  get Item() {
    return MockItem
  },
  Divider: () => null,
  ItemText: () => null,
  ItemRadio: () => null,
}))

const onPageSelected = jest.fn()
const onCurrentPageSelected = jest.fn()

function renderPager(initialPage = 0) {
  // A profile of someone else, so `null` stands in for the likes tab.
  return render(
    <GroupedPager
      isHeaderReady
      items={['all', 'own', 'media', 'videos', 'lists']}
      sections={{posts: 0, authored: 1, media: 2, videos: 3, lists: 4}}
      initialPage={initialPage}
      onPageSelected={onPageSelected}
      onCurrentPageSelected={onCurrentPageSelected}>
      {[
        () => <Text>all list</Text>,
        () => <Text>own list</Text>,
        () => <Text>media list</Text>,
        () => <Text>videos list</Text>,
        null,
        () => <Text>lists list</Text>,
      ]}
    </GroupedPager>,
  )
}

beforeEach(() => {
  jest.clearAllMocks()
  forkPrefs.remove(['profileLayout'])
})

describe('GroupedPager', () => {
  it('shows one tab per group, with a menu where there is a choice', () => {
    renderPager()
    expect(mockPager.items).toEqual(['all', 'media', 'lists'])
    expect(mockPager.forkMenus).toEqual([true, true, false])
    expect(screen.getByText('lists list')).toBeTruthy()
  })

  it('opens on the section a link or setting asks for', () => {
    renderPager(3)
    expect(mockPager.initialPage).toBe(1)
    expect(mockPager.items).toEqual(['all', 'videos', 'lists'])
    expect(screen.getByText('videos list')).toBeTruthy()
  })

  it('switches sections from the menu and starts from the top', () => {
    renderPager()
    act(() => mockPager.onCurrentPageSelected(0))
    expect(mockOpenMenu).toHaveBeenCalledTimes(1)
    expect(onCurrentPageSelected).not.toHaveBeenCalled()

    fireEvent.press(screen.getByTestId('forkProfileSection-1'))
    expect(mockPager.items[0]).toBe('own')
    expect(mockPager.forkScrollResetKey).toBe(1)
    expect(screen.getByText('own list')).toBeTruthy()
    expect(screen.queryByText('all list')).toBeNull()
    expect(onPageSelected).toHaveBeenLastCalledWith(1)
  })

  it('reports positions in the ungrouped list, remembering the pick', () => {
    renderPager()
    act(() => mockPager.onPageSelected(1))
    expect(onPageSelected).toHaveBeenLastCalledWith(2)
    act(() => mockPager.onCurrentPageSelected(1))
    fireEvent.press(screen.getByTestId('forkProfileSection-3'))
    act(() => mockPager.onPageSelected(2))
    expect(onPageSelected).toHaveBeenLastCalledWith(4)
    act(() => mockPager.onPageSelected(1))
    expect(onPageSelected).toHaveBeenLastCalledWith(3)
  })

  it('scrolls to the top when a tab without a menu is pressed again', () => {
    renderPager()
    act(() => mockPager.onCurrentPageSelected(2))
    expect(onCurrentPageSelected).toHaveBeenCalledWith(4)
    expect(mockOpenMenu).not.toHaveBeenCalled()
  })

  it('tells the screen when the requested section is hidden', () => {
    forkPrefs.set(['profileLayout'], toggleSection(DEFAULT_LAYOUT, 'posts'))
    renderPager(0)
    expect(mockPager.items[0]).toBe('own')
    expect(onPageSelected).toHaveBeenCalledWith(1)
  })

  it('follows a layout changed while the profile is open', () => {
    renderPager()
    act(() => mockPager.onPageSelected(2))
    expect(onPageSelected).toHaveBeenLastCalledWith(4)
    act(() =>
      forkPrefs.set(['profileLayout'], {
        ...DEFAULT_LAYOUT,
        groups: DEFAULT_LAYOUT.groups.flat().map(id => [id]),
      }),
    )
    expect(mockPager.items).toEqual(['all', 'own', 'media', 'videos', 'lists'])
    expect(mockPager.forkMenus).not.toContain(true)
    expect(onPageSelected).toHaveBeenLastCalledWith(0)
  })
})
