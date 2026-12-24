import {logger} from '#/logger'
import {IS_ANDROID} from '#/env'
import {type app} from '#/lexicons'
import {isPipSupported, openPip} from '../../../modules/fork-pip'
import {recordVideoWatched} from '../library/history'

let isAvailable: boolean | undefined

export function isPipAvailable() {
  isAvailable ??= IS_ANDROID && isPipSupported()
  return isAvailable
}

export function playInPip({
  video,
  post,
  positionSeconds,
  title,
}: {
  video: app.bsky.embed.video.View
  post?: app.bsky.feed.defs.PostView
  positionSeconds?: number
  /** The author of the post, unless given. */
  title?: string
}) {
  try {
    openPip({
      url: video.playlist,
      positionSeconds,
      aspectRatio: video.aspectRatio,
      title: title ?? (post?.author.displayName || post?.author.handle || ''),
    })
    if (post) recordVideoWatched(post)
  } catch (e) {
    logger.warn('fork: could not open pip', {safeMessage: e})
  }
}
