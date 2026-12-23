import {useNavigation} from '@react-navigation/native'

import {type NavigationProp} from '#/lib/routes/types'
import {Download_Stroke2_Corner0_Rounded as DownloadIcon} from '#/components/icons/Download'
import {SquareBehindSquare4_Stroke2_Corner0_Rounded as PipIcon} from '#/components/icons/SquareBehindSquare4'
import * as Menu from '#/components/Menu'
import {IS_NATIVE} from '#/env'
import {type app} from '#/lexicons'
import {useForkStrings} from '../i18n'
import {isPipAvailable, playInPip} from './pip'
import {getPostVideo} from './postVideo'
import {useSaveVideo} from './useSaveVideo'

/** Extra post menu entries. Renders nothing for posts without a video. */
export function ForkVideoMenuItems({
  post,
}: {
  post: app.bsky.feed.defs.PostView
}) {
  const video = getPostVideo(post)
  if (!IS_NATIVE || !video) return null
  return <Items post={post} video={video} />
}

function Items({
  post,
  video,
}: {
  post: app.bsky.feed.defs.PostView
  video: app.bsky.embed.video.View
}) {
  const s = useForkStrings()
  const saveVideo = useSaveVideo()
  const navigation = useNavigation<NavigationProp>()

  const onPressPip = () => {
    // The full-screen video feed would keep playing the same video behind it.
    const {routes, index} = navigation.getState() ?? {}
    if (routes?.[index ?? 0]?.name === 'VideoFeed' && navigation.canGoBack()) {
      navigation.goBack()
    }
    playInPip({video, post})
  }

  return (
    <>
      <Menu.Item
        testID="forkSaveVideoBtn"
        label={s.videoSave}
        onPress={() => void saveVideo(post, video)}>
        <Menu.ItemText>{s.videoSave}</Menu.ItemText>
        <Menu.ItemIcon icon={DownloadIcon} position="right" />
      </Menu.Item>
      {isPipAvailable() && (
        <Menu.Item testID="forkPipBtn" label={s.pipOpen} onPress={onPressPip}>
          <Menu.ItemText>{s.pipOpen}</Menu.ItemText>
          <Menu.ItemIcon icon={PipIcon} position="right" />
        </Menu.Item>
      )}
    </>
  )
}
