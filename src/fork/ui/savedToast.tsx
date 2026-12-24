import {i18n} from '@lingui/core'

import {Bookmark_Filled_Corner0_Rounded as BookmarkIcon} from '#/components/icons/Bookmark'
import * as Toast from '#/components/Toast'
import {getForkStrings} from '../i18n'
import {openForkDialog} from './dialogs'

/** Confirms a save and offers to file it, like X does. */
export function showSavedToast(uri: string) {
  const s = getForkStrings(i18n.locale)
  Toast.show(
    <Toast.Outer>
      <Toast.Icon icon={BookmarkIcon} />
      <Toast.Text>{s.bookmarkSaved}</Toast.Text>
      <Toast.Action
        label={s.folderChoose}
        onPress={() => openForkDialog({type: 'folders', uri})}>
        {s.folderChooseAction}
      </Toast.Action>
    </Toast.Outer>,
  )
}
