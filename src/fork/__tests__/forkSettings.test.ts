import {normalizeDefaultTab} from '../defaultProfileTab'
import {getForkStrings} from '../i18n'

describe('normalizeDefaultTab', () => {
  it('accepts known tabs and falls back to posts', () => {
    expect(normalizeDefaultTab('reposts')).toBe('reposts')
    expect(normalizeDefaultTab('authored')).toBe('authored')
    expect(normalizeDefaultTab('likes')).toBe('posts')
    expect(normalizeDefaultTab(undefined)).toBe('posts')
  })
})

describe('getForkStrings', () => {
  it('uses Korean for ko locales and English otherwise', () => {
    expect(getForkStrings('ko').tabAuthored).toBe('작성글')
    expect(getForkStrings('ko-KR').tabReposts).toBe('재게시')
    expect(getForkStrings('en').tabAuthored).toBe('Own posts')
    expect(getForkStrings('ja').tabAll).toBe('All')
  })

  it('has the same keys in every language', () => {
    expect(Object.keys(getForkStrings('ko')).sort()).toEqual(
      Object.keys(getForkStrings('en')).sort(),
    )
  })
})
