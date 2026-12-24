import {useEffect, useState} from 'react'

import {useAppviewClient, useSession} from '#/state/session'
import * as Dialog from '#/components/Dialog'
import * as Toast from '#/components/Toast'
import {useForkStrings} from '../i18n'
import {setForkRuntime} from '../runtime'
import {listenGeminiFallback} from '../translate'
import {type ForkDialog, listenForkDialogs} from './dialogs'
import {EditFolderDialogInner, FolderPickerDialogInner} from './FolderDialogs'
import {ProfileTabsDialogInner} from './ProfileTabsDialog'
import {SettingsDialogInner} from './SettingsDialog'
import {TranslationDialogInner} from './TranslationDialog'

/** Mounted once in the app shell. */
export function ForkGlobals() {
  const s = useForkStrings()
  const {currentAccount} = useSession()
  const client = useAppviewClient()
  const did = currentAccount?.did
  const control = Dialog.useDialogControl()
  const [dialog, setDialog] = useState<ForkDialog>()

  useEffect(() => {
    setForkRuntime({did, client})
  }, [did, client])

  useEffect(() => {
    return listenForkDialogs(next => {
      setDialog(next)
      control.open()
    })
  }, [control])

  useEffect(() => {
    return listenGeminiFallback(kind => {
      Toast.show(s.geminiFallback[kind], {type: 'warning'})
    })
  }, [s])

  return (
    <Dialog.Outer
      control={control}
      onClose={() => setDialog(undefined)}
      nativeOptions={{preventExpansion: dialog?.type === 'editFolder'}}>
      <Dialog.Handle />
      {dialog?.type === 'settings' && <SettingsDialogInner did={did} />}
      {dialog?.type === 'profileTabs' && <ProfileTabsDialogInner />}
      {dialog?.type === 'folders' && (
        <FolderPickerDialogInner did={did} uri={dialog.uri} />
      )}
      {dialog?.type === 'editFolder' && (
        <EditFolderDialogInner did={did} folderId={dialog.folderId} />
      )}
      {dialog?.type === 'translation' && (
        <TranslationDialogInner
          text={dialog.text}
          targetLanguage={dialog.targetLanguage}
          postUri={dialog.postUri}
        />
      )}
    </Dialog.Outer>
  )
}
