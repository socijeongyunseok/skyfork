import {Fragment, type JSX, useMemo, useRef, useState} from 'react'

import {
  PagerWithHeader,
  type PagerWithHeaderChildParams,
  type PagerWithHeaderProps,
} from '#/view/com/pager/PagerWithHeader'
import * as Menu from '#/components/Menu'
import {IS_WEB} from '#/env'
import {getActiveSection, groupSections, type SectionIndexes} from './groups'

type RenderSection = (props: PagerWithHeaderChildParams) => JSX.Element

/**
 * Drop-in for `PagerWithHeader` on the profile screen. It takes the same flat
 * list of sections, and every index it accepts or reports is a position in
 * that list, so the screen doesn't need to know about the groups.
 */
export function GroupedPager({
  items,
  children,
  sections,
  initialPage = 0,
  onPageSelected,
  onCurrentPageSelected,
  ...props
}: Omit<PagerWithHeaderProps, 'children' | 'ref'> & {
  children: (RenderSection | null)[]
  sections: SectionIndexes
}) {
  const menuControl = Menu.useMenuControl()
  const [menuGroupId, setMenuGroupId] = useState<string>()

  const sectionsKey = JSON.stringify(sections)
  const groups = useMemo(
    () => groupSections(JSON.parse(sectionsKey) as SectionIndexes),
    [sectionsKey],
  )
  const [picked, setPicked] = useState<Record<string, number>>(() => {
    const group = groups.find(g => g.sections.includes(initialPage))
    return group ? {[group.id]: initialPage} : {}
  })
  const [initialGroup] = useState(() =>
    Math.max(
      0,
      groups.findIndex(g => g.sections.includes(initialPage)),
    ),
  )
  /** Bumped on every menu pick; the new list starts from the top. */
  const [resetKey, setResetKey] = useState(0)
  const lastSectionRef = useRef(initialPage)

  const renderers = children.filter(child => child !== null)

  // The tab bar is memoized on these.
  const itemsKey = JSON.stringify(items)
  const tabItems = useMemo(() => {
    const labels = JSON.parse(itemsKey) as string[]
    return groups.map(g => labels[getActiveSection(g, picked)])
  }, [groups, picked, itemsKey])
  const tabMenus = useMemo(
    () => groups.map(g => g.sections.length > 1),
    [groups],
  )

  // The web app keeps its flat tabs: its tab bar has room and no menus.
  if (IS_WEB) {
    return (
      <PagerWithHeader
        {...props}
        items={items}
        initialPage={initialPage}
        onPageSelected={onPageSelected}
        onCurrentPageSelected={onCurrentPageSelected}>
        {renderers}
      </PagerWithHeader>
    )
  }

  const report = (section: number) => {
    if (lastSectionRef.current === section) return
    lastSectionRef.current = section
    onPageSelected?.(section)
  }

  const menuGroup = groups.find(g => g.id === menuGroupId)
  const menuSection = menuGroup && getActiveSection(menuGroup, picked)

  return (
    <>
      <PagerWithHeader
        {...props}
        items={tabItems}
        forkMenus={tabMenus}
        forkScrollResetKey={resetKey}
        initialPage={initialGroup}
        onPageSelected={page => {
          const group = groups[page]
          if (group) report(getActiveSection(group, picked))
        }}
        onCurrentPageSelected={page => {
          const group = groups[page]
          if (!group) return
          if (group.sections.length > 1) {
            setMenuGroupId(group.id)
            menuControl.open()
          } else {
            onCurrentPageSelected?.(group.sections[0])
          }
        }}>
        {groups.map(group => {
          const section = getActiveSection(group, picked)
          const render = renderers[section]
          return (params: PagerWithHeaderChildParams) => (
            // Keyed, so one section's list never inherits another's state.
            <Fragment key={section}>{render?.(params)}</Fragment>
          )
        })}
      </PagerWithHeader>

      <Menu.Root control={menuControl}>
        <Menu.Outer>
          <Menu.Group>
            {(menuGroup?.sections ?? []).map(section => (
              <Menu.Item
                key={section}
                label={items[section]}
                testID={`forkProfileSection-${section}`}
                onPress={() => {
                  if (!menuGroup) return
                  if (section === menuSection) {
                    onCurrentPageSelected?.(section)
                    return
                  }
                  setPicked(prev => ({...prev, [menuGroup.id]: section}))
                  setResetKey(key => key + 1)
                  report(section)
                }}>
                <Menu.ItemText>{items[section]}</Menu.ItemText>
                <Menu.ItemRadio selected={section === menuSection} />
              </Menu.Item>
            ))}
          </Menu.Group>
        </Menu.Outer>
      </Menu.Root>
    </>
  )
}
