/*
 * Undo send. Posts are public the moment they are created, so instead of
 * deleting afterwards the composer waits a few seconds before it sends.
 */
import {useCallback, useEffect, useRef, useState} from 'react'
import {AppState, Keyboard} from 'react-native'

import {getUndoSeconds} from './prefs'

export type UndoPublish = {
  /** When the post goes out (epoch ms), or null when nothing is waiting. */
  sendAt: number | null
  /** Resolves to true when it's time to send, false if the user undid it. */
  wait: () => Promise<boolean>
  sendNow: () => void
  /** Returns whether there was anything to undo. */
  undo: () => boolean
}

export function useUndoPublish(): UndoPublish {
  const [sendAt, setSendAt] = useState<number | null>(null)
  const resolveRef = useRef<((send: boolean) => void) | null>(null)

  const settle = useCallback((send: boolean) => {
    const resolve = resolveRef.current
    if (!resolve) return false
    resolveRef.current = null
    setSendAt(null)
    resolve(send)
    return true
  }, [])

  const wait = useCallback(() => {
    const seconds = getUndoSeconds()
    if (!seconds) return Promise.resolve(true)
    Keyboard.dismiss()
    return new Promise<boolean>(resolve => {
      resolveRef.current = resolve
      setSendAt(Date.now() + seconds * 1000)
    })
  }, [])

  useEffect(() => {
    if (sendAt === null) return
    const timer = setTimeout(
      () => settle(true),
      Math.max(0, sendAt - Date.now()),
    )
    // Android may freeze timers in the background. Leaving the app without
    // pressing undo means "send it", so don't let the post hang there.
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background') settle(true)
    })
    return () => {
      clearTimeout(timer)
      sub.remove()
    }
  }, [sendAt, settle])

  useEffect(() => {
    return () => {
      settle(false)
    }
  }, [settle])

  const sendNow = useCallback(() => {
    settle(true)
  }, [settle])
  const undo = useCallback(() => settle(false), [settle])

  return {sendAt, wait, sendNow, undo}
}
