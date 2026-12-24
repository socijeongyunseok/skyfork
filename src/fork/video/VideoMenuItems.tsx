import {useNavigation} from '@react-navigation/native'

import {type NavigationProp} from '#/lib/routes/types'
import {Download_Stroke2_Corner0_Rounded as DownloadIcon} from '#/components/icons/Download'
import {SquareBehindSquare4_Stroke2_Corner0_Rounded as PipIcon} from '#/components/icons/SquareBehindSquare4'
import * as Menu from '#/components/Menu'
import {IS_NATIVE} from '#/env'
import {type app} from '#/lexicons'
import {useForkStrings} from '../i18n'
import {isPipAvailable, playInPip} from './pip'
import {getPostMedia, type PostMedia} from './postVideo'
import {useSaveVideo} from './useSaveVideo'

/** Extra post menu entries. Renders nothing for posts without a video or GIF. */
export function ForkVideoMenuItems({
  post,
}: {
  post: app.bsky.feed.defs.PostView
}) {
  const media = getPostMedia(post)
  if (!IS_NATIVE || !media) return null
  return <Items post={post} media={media} />
}

function Items({
  post,
  media,
}: {
  post: app.bsky.feed.defs.PostView
  media: PostMedia
}) {
  const s = useForkStrings()
  const saveVideo = useSaveVideo()
  const navigation = useNavigation<NavigationProp>()

  const save = media.isGif ? s.gifSave : s.videoSave

  const onPressPip = () => {
    if (media.kind !== 'video') return
    // The full-screen video feed would keep playing the same video behind it.
    const {routes, index} = navigation.getState() ?? {}
    if (routes?.[index ?? 0]?.name === 'VideoFeed' && navigation.canGoBack()) {
      navigation.goBack()
    }
    playInPip({
      video: media.video,
      title: media.author.displayName || media.author.handle,
      // History keeps whole posts, so a quoted one can't be added from here.
      post: media.uri === post.uri ? post : undefined,
    })
  }

  return (
    <>
      <Menu.Item
        testID="forkSaveVideoBtn"
        label={save}
        onPress={() => void saveVideo(media)}>
        <Menu.ItemText>{save}</Menu.ItemText>
        <Menu.ItemIcon icon={DownloadIcon} position="right" />
      </Menu.Item>
      {!media.isGif && isPipAvailable() && (
        <Menu.Item testID="forkPipBtn" label={s.pipOpen} onPress={onPressPip}>
          <Menu.ItemText>{s.pipOpen}</Menu.ItemText>
          <Menu.ItemIcon icon={PipIcon} position="right" />
        </Menu.Item>
      )}
    </>
  )
}
