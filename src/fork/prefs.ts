/*
 * Device-local fork settings.
 *
 * Uses its own MMKV instance instead of `#/storage/schema` or the persisted
 * state schema, so upstream schema changes never conflict with the fork.
 */
import {useCallback, useMemo} from 'react'

import {Storage, useStorage} from '#/storage'
import {type ForkDefaultTab} from './defaultProfileTab'
import {normalizeLayout, type ProfileLayout} from './profile/groups'
import {DEFAULT_ACCENT, parseHex} from './theme/palette'

export const UNDO_SECONDS_OPTIONS = [0, 5, 10, 20, 30] as const
export type UndoSeconds = (typeof UNDO_SECONDS_OPTIONS)[number]
export const DEFAULT_UNDO_SECONDS: UndoSeconds = 5

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'

export const LOGIN_BACKGROUNDS = ['hills', 'sky', 'photo'] as const
export type LoginBackground = (typeof LOGIN_BACKGROUNDS)[number]

export const LOGOS = [
  'emu',
  'emu_stare',
  'emu_side',
  'dragonfly',
  'heron',
  'heron_fish',
  'penguin_fox',
  'fork',
] as const
export type LogoId = (typeof LOGOS)[number]
/** Also the launcher icon the app is built with (fork/app-config.js). */
export const DEFAULT_LOGO: LogoId = 'emu'

export type ForkPrefsSchema = {
  defaultProfileTab: ForkDefaultTab
  /** Unset or null for the default. */
  profileLayout: ProfileLayout | null
  undoSeconds: number
  historyDisabled: boolean
  geminiDisabled: boolean
  /** Never exported in backups and never logged. */
  geminiApiKey: string
  geminiModel: string
  accentColor: string
  logo: LogoId
  startAnimationDisabled: boolean
  /** What Android was last told to show, see brand/systemSplash.ts. */
  systemSplashLogo: LogoId
  loginBackground: LoginBackground
  /** File name inside the app's documents folder. */
  loginPhoto: string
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

export function getAccentColor(): string {
  return parseHex(forkPrefs.get(['accentColor'])) ?? DEFAULT_ACCENT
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
  profileLayout: ['profileLayout'] as ['profileLayout'],
  undoSeconds: ['undoSeconds'] as ['undoSeconds'],
  historyDisabled: ['historyDisabled'] as ['historyDisabled'],
  geminiDisabled: ['geminiDisabled'] as ['geminiDisabled'],
  geminiApiKey: ['geminiApiKey'] as ['geminiApiKey'],
  geminiModel: ['geminiModel'] as ['geminiModel'],
  accentColor: ['accentColor'] as ['accentColor'],
  logo: ['logo'] as ['logo'],
  startAnimationDisabled: ['startAnimationDisabled'] as [
    'startAnimationDisabled',
  ],
  loginBackground: ['loginBackground'] as ['loginBackground'],
  loginPhoto: ['loginPhoto'] as ['loginPhoto'],
}

/** Undefined stands for the default layout. */
export function useProfileLayout() {
  const [value, setValue] = useStorage(forkPrefs, KEYS.profileLayout)
  const layout = useMemo(() => normalizeLayout(value), [value])
  const set = useCallback(
    (next: ProfileLayout | undefined) =>
      setValue(normalizeLayout(next) ?? null),
    [setValue],
  )
  return [layout, set] as const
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

export function useAccentColor() {
  const [value, setValue] = useStorage(forkPrefs, KEYS.accentColor)
  return [parseHex(value) ?? DEFAULT_ACCENT, setValue] as const
}

export function useLogo() {
  const [value, setValue] = useStorage(forkPrefs, KEYS.logo)
  const logo = value && LOGOS.includes(value) ? value : DEFAULT_LOGO
  return [logo, setValue] as const
}

/** The logo rushing at you when the app starts. On by default. */
export function useStartAnimation() {
  const [disabled, setDisabled] = useStorage(
    forkPrefs,
    KEYS.startAnimationDisabled,
  )
  const setEnabled = useCallback(
    (enabled: boolean) => setDisabled(!enabled),
    [setDisabled],
  )
  return [!disabled, setEnabled] as const
}

export function useLoginBackground() {
  const [value, setValue] = useStorage(forkPrefs, KEYS.loginBackground)
  const [photo, setPhoto] = useStorage(forkPrefs, KEYS.loginPhoto)
  const isUsable =
    value && LOGIN_BACKGROUNDS.includes(value) && (value !== 'photo' || photo)
  return {
    background: isUsable ? value : 'hills',
    setBackground: setValue,
    photo,
    setPhoto,
  } as const
}
