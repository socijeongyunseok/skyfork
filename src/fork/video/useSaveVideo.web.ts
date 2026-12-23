import {type app} from '#/lexicons'

/** The menu item isn't shown on web. */
export function useSaveVideo() {
  return (
    _post: app.bsky.feed.defs.PostView,
    _video: app.bsky.embed.video.View,
  ) => Promise.resolve()
}
