/*
 * Lets any code open the fork's dialogs, which are mounted once in the shell
 * (see `ForkGlobals`). Feeds render far too many posts for one dialog each.
 */
export type ForkDialog =
  | {type: 'settings'}
  | {type: 'profileTabs'}
  | {type: 'folders'; uri: string}
  | {type: 'editFolder'; folderId: string}
  | {
      type: 'translation'
      text: string
      targetLanguage: string
      /** Set for public posts only: allows translating off the device. */
      postUri?: string
    }

type Listener = (dialog: ForkDialog) => void

let listener: Listener | undefined

export function openForkDialog(dialog: ForkDialog) {
  listener?.(dialog)
}

export function listenForkDialogs(next: Listener) {
  listener = next
  return () => {
    if (listener === next) listener = undefined
  }
}
