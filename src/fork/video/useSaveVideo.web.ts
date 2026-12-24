import {type PostMedia} from './postVideo'

/** The buttons aren't shown on web. */
export function useSaveVideo() {
  return (_media: PostMedia) => Promise.resolve()
}
