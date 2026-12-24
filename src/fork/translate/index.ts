/*
 * Post translation: Gemini when the user has entered a key, the device's own
 * translator otherwise or whenever Gemini can't answer.
 */
import {i18n} from '@lingui/core'

import {codeToLanguageName} from '#/locale/helpers'
import {type GeminiConfig, getGeminiConfig} from '../prefs'
import {getCachedTranslation, setCachedTranslation} from './cache'
import {fetchTranslationContext} from './context'
import {
  buildGeminiRequest,
  callGemini,
  GeminiError,
  type GeminiErrorKind,
} from './gemini'

type Result = {
  translatedText: string
  targetLanguage: string
  sourceLanguage: string | null
}

const QUOTA_COOLDOWN_MS = 60e3
const NOTICE_INTERVAL_MS = 60e3

let quotaCooldownUntil = 0
const lastNoticeAt: Partial<Record<GeminiErrorKind, number>> = {}

/** Say why the plainer translation is showing, but not on every post. */
function notifyFallback(kind: GeminiErrorKind) {
  const now = Date.now()
  if (now - (lastNoticeAt[kind] ?? 0) < NOTICE_INTERVAL_MS) return
  lastNoticeAt[kind] = now
  onFallback?.(kind)
}

let onFallback: ((kind: GeminiErrorKind) => void) | undefined

/** `ForkGlobals` shows the notice; toasts can't load where this is imported. */
export function listenGeminiFallback(cb: (kind: GeminiErrorKind) => void) {
  onFallback = cb
  return () => {
    if (onFallback === cb) onFallback = undefined
  }
}

export function resetFallbackState() {
  quotaCooldownUntil = 0
  for (const kind of Object.keys(lastNoticeAt)) {
    delete lastNoticeAt[kind as GeminiErrorKind]
  }
}

async function translateWithGemini(
  config: GeminiConfig,
  params: {
    uri: string
    text: string
    targetLanguage: string
    sourceLanguage?: string
  },
): Promise<Result> {
  const {uri, text, targetLanguage, sourceLanguage} = params
  const cached = getCachedTranslation(uri, text, targetLanguage, sourceLanguage)
  if (cached) {
    return {
      translatedText: cached.translation,
      targetLanguage,
      sourceLanguage: cached.sourceLanguage ?? sourceLanguage ?? null,
    }
  }

  const res = await callGemini({
    ...config,
    request: buildGeminiRequest({
      text,
      // English names; the prompt is in English.
      targetLanguageName: codeToLanguageName(targetLanguage, 'en'),
      sourceLanguage,
      context: await fetchTranslationContext(uri),
    }),
  })
  setCachedTranslation(uri, targetLanguage, sourceLanguage, {
    text,
    translation: res.translation,
    sourceLanguage: res.sourceLanguage,
  })
  return {
    translatedText: res.translation,
    targetLanguage,
    sourceLanguage: res.sourceLanguage ?? sourceLanguage ?? null,
  }
}

/**
 * Only for public posts, since the text leaves the device. Direct messages
 * use `translateOnDevice` and nothing else.
 */
export async function forkTranslatePost<T extends Result>({
  uri,
  text,
  targetLanguage,
  sourceLanguage,
  onDevice,
}: {
  uri: string
  text: string
  targetLanguage: string
  sourceLanguage?: string
  onDevice: () => Promise<T>
}): Promise<T | Result> {
  const config = getGeminiConfig()
  if (!config || !uri.startsWith('at://') || !text.trim()) return onDevice()
  if (Date.now() < quotaCooldownUntil) return onDevice()
  try {
    return await translateWithGemini(config, {
      uri,
      text,
      targetLanguage,
      sourceLanguage,
    })
  } catch (e) {
    const kind = e instanceof GeminiError ? e.kind : 'other'
    if (kind === 'quota') quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS
    notifyFallback(kind)
    return onDevice()
  }
}

/** For the settings screen: throws a `GeminiError` if the key doesn't work. */
export async function testGemini(config: GeminiConfig) {
  const res = await callGemini({
    ...config,
    request: buildGeminiRequest({
      text: 'ngl this one got me, gonna need a minute',
      targetLanguageName: codeToLanguageName(i18n.locale || 'en', 'en'),
    }),
  })
  return res.translation
}
