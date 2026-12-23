import {onTranslateTask} from '@bsky.app/expo-translate-text'

import {IS_TRANSLATION_SUPPORTED} from '#/env'

/** Translates without sending the text anywhere. */
export async function translateOnDevice(text: string, targetLanguage: string) {
  if (!IS_TRANSLATION_SUPPORTED) throw new Error('Not supported')
  const result = await onTranslateTask({
    input: text,
    // ML Kit only takes two-letter codes.
    targetLangCode: targetLanguage.split('-')[0],
  })
  const translatedText =
    typeof result.translatedTexts === 'string' ? result.translatedTexts : ''
  if (!translatedText) throw new Error('Empty translation')
  return {
    translatedText,
    targetLanguage,
    sourceLanguage: result.sourceLanguage ?? null,
  }
}
