import {useState} from 'react'
import {View} from 'react-native'

import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import * as Dialog from '#/components/Dialog'
import * as TextField from '#/components/forms/TextField'
import * as Toggle from '#/components/forms/Toggle'
import {Text} from '#/components/Typography'
import {useForkStrings} from '../i18n'
import {
  addFolder,
  deleteFolder,
  MAX_FOLDER_NAME,
  renameFolder,
  setPostFolders,
  useFolderState,
} from '../library/folders'

function FolderNameField({
  value,
  onChange,
  onSubmit,
  isTaken,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isTaken: boolean
}) {
  const t = useTheme()
  const s = useForkStrings()
  return (
    <View style={[a.gap_xs]}>
      <TextField.Root isInvalid={isTaken}>
        <Dialog.Input
          label={s.folderNamePlaceholder}
          placeholder={s.folderNamePlaceholder}
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          maxLength={MAX_FOLDER_NAME}
          returnKeyType="done"
        />
      </TextField.Root>
      {isTaken && (
        <Text style={[a.text_sm, {color: t.palette.negative_500}]}>
          {s.folderNameTaken}
        </Text>
      )}
    </View>
  )
}

export function FolderPickerDialogInner({
  did,
  uri,
}: {
  did: string | undefined
  uri: string
}) {
  const t = useTheme()
  const s = useForkStrings()
  const control = Dialog.useDialogContext()
  const [state, update] = useFolderState(did)
  const [name, setName] = useState('')
  const [isTaken, setIsTaken] = useState(false)

  const onAdd = () => {
    if (!name.trim()) return
    const next = addFolder(state, name)
    if (next === state) {
      setIsTaken(true)
      return
    }
    // The reason to make a folder here is to put this post in it.
    const created = next.folders[next.folders.length - 1]
    update(() =>
      setPostFolders(next, uri, [...(next.items[uri] ?? []), created.id]),
    )
    setName('')
  }

  return (
    <Dialog.ScrollableInner label={s.folderChoose}>
      <View style={[a.gap_lg]}>
        <Text style={[a.text_xl, a.font_bold]}>{s.folderChoose}</Text>
        {state.folders.length ? (
          <Toggle.Group
            label={s.folderChoose}
            type="checkbox"
            values={state.items[uri] ?? []}
            onChange={ids => update(st => setPostFolders(st, uri, ids))}>
            <View style={[a.gap_xs]}>
              {state.folders.map(folder => (
                <Toggle.Item
                  key={folder.id}
                  name={folder.id}
                  label={folder.name}>
                  {({selected}) => (
                    <Toggle.Panel active={selected}>
                      <Toggle.Checkbox />
                      <Toggle.LabelText style={[a.flex_1]}>
                        {folder.name}
                      </Toggle.LabelText>
                    </Toggle.Panel>
                  )}
                </Toggle.Item>
              ))}
            </View>
          </Toggle.Group>
        ) : (
          <Text style={[a.text_md, t.atoms.text_contrast_medium]}>
            {s.folderEmpty}
          </Text>
        )}
        <View style={[a.flex_row, a.gap_sm, a.align_start]}>
          <View style={[a.flex_1]}>
            <FolderNameField
              value={name}
              onChange={value => {
                setName(value)
                setIsTaken(false)
              }}
              onSubmit={onAdd}
              isTaken={isTaken}
            />
          </View>
          <Button
            label={s.folderNew}
            size="large"
            color="secondary"
            disabled={!name.trim()}
            onPress={onAdd}>
            <ButtonText>{s.folderAdd}</ButtonText>
          </Button>
        </View>
        <Button
          label={s.folderDone}
          size="large"
          color="primary"
          onPress={() => control.close()}>
          <ButtonText>{s.folderDone}</ButtonText>
        </Button>
      </View>
    </Dialog.ScrollableInner>
  )
}

export function EditFolderDialogInner({
  did,
  folderId,
}: {
  did: string | undefined
  folderId: string
}) {
  const t = useTheme()
  const s = useForkStrings()
  const control = Dialog.useDialogContext()
  const [state, update] = useFolderState(did)
  const folder = state.folders.find(f => f.id === folderId)
  const [name, setName] = useState(folder?.name ?? '')
  const [isTaken, setIsTaken] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const onSave = () => {
    if (!name.trim()) return
    const cleaned = name.normalize('NFC').replace(/\s+/g, ' ').trim()
    if (state.folders.some(f => f.id !== folderId && f.name === cleaned)) {
      setIsTaken(true)
      return
    }
    update(st => renameFolder(st, folderId, name))
    control.close()
  }

  if (isDeleting) {
    return (
      <Dialog.ScrollableInner label={s.folderDelete}>
        <View style={[a.gap_lg]}>
          <View style={[a.gap_xs]}>
            <Text style={[a.text_xl, a.font_bold]}>
              {s.folderDeleteTitle(folder?.name ?? '')}
            </Text>
            <Text style={[a.text_md, t.atoms.text_contrast_medium]}>
              {s.folderDeleteDescription}
            </Text>
          </View>
          <View style={[a.gap_sm]}>
            <Button
              label={s.folderDelete}
              size="large"
              color="negative"
              onPress={() => {
                control.close(() => update(st => deleteFolder(st, folderId)))
              }}>
              <ButtonText>{s.folderDelete}</ButtonText>
            </Button>
            <Button
              label={s.cancel}
              size="large"
              color="secondary"
              onPress={() => setIsDeleting(false)}>
              <ButtonText>{s.cancel}</ButtonText>
            </Button>
          </View>
        </View>
      </Dialog.ScrollableInner>
    )
  }

  return (
    <Dialog.ScrollableInner label={s.folderRename}>
      <View style={[a.gap_lg]}>
        <Text style={[a.text_xl, a.font_bold]}>{s.folderRename}</Text>
        <FolderNameField
          value={name}
          onChange={value => {
            setName(value)
            setIsTaken(false)
          }}
          onSubmit={onSave}
          isTaken={isTaken}
        />
        <View style={[a.gap_sm]}>
          <Button
            label={s.folderSave}
            size="large"
            color="primary"
            disabled={!name.trim()}
            onPress={onSave}>
            <ButtonText>{s.folderSave}</ButtonText>
          </Button>
          <Button
            label={s.folderDelete}
            size="large"
            color="negative_subtle"
            onPress={() => setIsDeleting(true)}>
            <ButtonText>{s.folderDelete}</ButtonText>
          </Button>
        </View>
      </View>
    </Dialog.ScrollableInner>
  )
}
