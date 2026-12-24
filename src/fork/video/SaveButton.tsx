import {Download_Stroke2_Corner0_Rounded as DownloadIcon} from '#/components/icons/Download'
import {IS_NATIVE} from '#/env'
import {type app} from '#/lexicons'
import {useForkStrings} from '../i18n'
import {InlineButton} from './InlineButton'
import {isPipAvailable} from './pip'
import {getPostMedia, type PostMedia} from './postVideo'
import {useSaveVideo} from './useSaveVideo'

/** On videos and GIFs. `post` is the one they are in, not one quoting it. */
export function ForkSaveButton({
  post,
  embed,
}: {
  /** Missing in the composer and in chats, where there's nothing to save. */
  post: app.bsky.feed.defs.PostView | undefined
  embed: unknown
}) {
  const media = post && getPostMedia({...post, embed})
  if (!IS_NATIVE || !media) return null
  return <Inner media={media} />
}

function Inner({media}: {media: PostMedia}) {
  const s = useForkStrings()
  const saveVideo = useSaveVideo()
  return (
    <InlineButton
      testID="forkSaveInlineBtn"
      icon={DownloadIcon}
      label={media.isGif ? s.gifSave : s.videoSave}
      onPress={() => void saveVideo(media)}
      style={
        media.isGif
          ? // The badge is on the right, and all of a GIF is a play button.
            {left: 6, zIndex: 3}
          : {right: isPipAvailable() ? 72 : 39}
      }
    />
  )
}
