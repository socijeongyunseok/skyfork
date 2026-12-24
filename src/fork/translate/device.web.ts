/** Browsers have no translator the app can call. */
export function translateOnDevice(
  _text: string,
  _targetLanguage: string,
): Promise<{
  translatedText: string
  targetLanguage: string
  sourceLanguage: string | null
}> {
  return Promise.reject(new Error('Not supported'))
}
