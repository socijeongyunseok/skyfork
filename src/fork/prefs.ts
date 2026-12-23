/*
 * Device-local fork settings.
 *
 * Uses its own MMKV instance instead of `#/storage/schema` or the persisted
 * state schema, so upstream schema changes never conflict with the fork.
 */
import {useCallback} from 'react'

import {Storage, useStorage} from '#/storage'
import {type ForkDefaultTab} from './defaultProfileTab'

export const UNDO_SECONDS_OPTIONS = [0, 5, 10, 20, 30] as const
export type UndoSeconds = (typeof UNDO_SECONDS_OPTIONS)[number]
export const DEFAULT_UNDO_SECONDS: UndoSeconds = 5

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'

export type ForkPrefsSchema = {
  defaultProfileTab: ForkDefaultTab
  undoSeconds: number
  historyDisabled: boolean
  geminiDisabled: boolean
  /** Never exported in backups and never logged. */
  geminiApiKey: string
  geminiModel: string
}

export const forkPrefs = new Storage<[], ForkPrefsSchema>({id: 'fork_prefs'})

export function normalizeUndoSeconds(value: unknown): UndoSeconds {
  return UNDO_SECONDS_OPTIONS.includes(value as UndoSeconds)
    ? (value as UndoSeconds)
    : DEFAULT_UNDO_SECONDS
}

export function getUndoSeconds(): UndoSeconds {
  return normalizeUndoSeconds(forkPrefs.get(['undoSeconds']))
}

export function isHistoryEnabled(): boolean {
  return !forkPrefs.get(['historyDisabled'])
}

export type GeminiConfig = {apiKey: string; model: string}

/** Undefined when there is no key or the user turned Gemini off. */
export function getGeminiConfig(): GeminiConfig | undefined {
  if (forkPrefs.get(['geminiDisabled'])) return undefined
  const apiKey = forkPrefs.get(['geminiApiKey'])?.trim()
  if (!apiKey) return undefined
  return {apiKey, model: normalizeModel(forkPrefs.get(['geminiModel']))}
}

/** Accepts `models/x` or `x`; anything unusable falls back to the default. */
export function normalizeModel(value: string | undefined): string {
  const model = (value ?? '').trim().replace(/^models\//, '')
  return /^[\w.-]+$/.test(model) ? model : DEFAULT_GEMINI_MODEL
}

// Stable references: `useStorage` subscribes with the array as a dependency.
const KEYS = {
  undoSeconds: ['undoSeconds'] as ['undoSeconds'],
  historyDisabled: ['historyDisabled'] as ['historyDisabled'],
  geminiDisabled: ['geminiDisabled'] as ['geminiDisabled'],
  geminiApiKey: ['geminiApiKey'] as ['geminiApiKey'],
  geminiModel: ['geminiModel'] as ['geminiModel'],
}

export function useUndoSeconds() {
  const [value, setValue] = useStorage(forkPrefs, KEYS.undoSeconds)
  const set = useCallback((v: UndoSeconds) => setValue(v), [setValue])
  return [normalizeUndoSeconds(value), set] as const
}

export function useHistoryEnabled() {
  const [disabled, setDisabled] = useStorage(forkPrefs, KEYS.historyDisabled)
  const set = useCallback((on: boolean) => setDisabled(!on), [setDisabled])
  return [!disabled, set] as const
}

export function useGeminiPrefs() {
  const [disabled, setDisabled] = useStorage(forkPrefs, KEYS.geminiDisabled)
  const [apiKey, setApiKey] = useStorage(forkPrefs, KEYS.geminiApiKey)
  const [model, setModel] = useStorage(forkPrefs, KEYS.geminiModel)
  return {
    enabled: !disabled,
    setEnabled: (on: boolean) => setDisabled(!on),
    apiKey: apiKey ?? '',
    setApiKey,
    model: model ?? '',
    setModel,
  }
}
