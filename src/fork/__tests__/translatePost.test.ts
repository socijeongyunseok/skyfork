import {forkPrefs} from '../prefs'
import {
  forkTranslatePost,
  listenGeminiFallback,
  resetFallbackState,
} from '../translate'
import {clearTranslationCache} from '../translate/cache'

const uri = 'at://did:plc:a/app.bsky.feed.post/1'
const deviceResult = {
  translatedText: '기기 번역',
  targetLanguage: 'ko',
  sourceLanguage: 'en',
}
const onDevice = jest.fn(() => Promise.resolve(deviceResult))
const originalFetch = global.fetch
const fetchMock = jest.fn()
const onFallback = jest.fn()

function reply(translation: string) {
  return {
    ok: true,
    json: () =>
      Promise.resolve({
        candidates: [
          {
            content: {
              parts: [
                {text: JSON.stringify({translation, sourceLanguage: 'en'})},
              ],
            },
          },
        ],
      }),
  }
}

const translate = (text = 'hello', key = uri) =>
  forkTranslatePost({uri: key, text, targetLanguage: 'ko', onDevice})

beforeEach(() => {
  jest.clearAllMocks()
  fetchMock.mockReset()
  global.fetch = fetchMock
  clearTranslationCache()
  resetFallbackState()
  listenGeminiFallback(onFallback)
  forkPrefs.set(['geminiApiKey'], 'key')
  forkPrefs.set(['geminiDisabled'], false)
})
afterAll(() => {
  global.fetch = originalFetch
})

describe('forkTranslatePost', () => {
  it('stays on the device without a key or when turned off', async () => {
    forkPrefs.set(['geminiApiKey'], ' ')
    expect((await translate()).translatedText).toBe('기기 번역')
    forkPrefs.set(['geminiApiKey'], 'key')
    forkPrefs.set(['geminiDisabled'], true)
    expect((await translate()).translatedText).toBe('기기 번역')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('asks Gemini once per post, and again if the post was edited', async () => {
    fetchMock.mockResolvedValue(reply('안녕'))
    expect(await translate()).toEqual({
      translatedText: '안녕',
      targetLanguage: 'ko',
      sourceLanguage: 'en',
    })
    await translate()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await translate('hello!')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(onDevice).not.toHaveBeenCalled()
  })

  it('falls back on quota, says so once, and pauses requests', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 429,
      text: () => Promise.resolve(''),
    })
    expect((await translate()).translatedText).toBe('기기 번역')
    expect((await translate('two')).translatedText).toBe('기기 번역')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(onFallback.mock.calls).toEqual([['quota']])
  })

  it('never sends anything that is not a post', async () => {
    fetchMock.mockResolvedValue(reply('안녕'))
    await translate('hello', 'message-id')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
