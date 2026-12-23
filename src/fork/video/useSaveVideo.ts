import {useCallback} from 'react'
import {Directory, File, Paths} from 'expo-file-system'
import {AtUri} from '@atproto/syntax'

import {safeDelete} from '#/lib/media/manip'
import {Album, Asset, usePermissions} from '#/lib/media/media-library'
import {logger} from '#/logger'
import * as Toast from '#/components/Toast'
import {type app} from '#/lexicons'
import {useForkStrings} from '../i18n'
import {resolveBlobUrl, videoExtension} from './blob'

const ALBUM = 'Skyfork'
const saving = new Set<string>()

async function addToLibrary(path: string) {
  const album = await Album.get(ALBUM)
  try {
    if (album) await Asset.create(path, album)
    else await Album.create(ALBUM, [path])
  } catch (e) {
    // The album can belong to a previous install, which this one can't write
    // to. The gallery itself always works.
    logger.info('fork: could not use album', {safeMessage: e})
    await Asset.create(path)
  }
}

async function saveVideo(
  post: app.bsky.feed.defs.PostView,
  video: app.bsky.embed.video.View,
) {
  const url = await resolveBlobUrl(post.author.did, video.cid)
  const name = `${post.author.handle}-${new AtUri(post.uri).rkey}`.replace(
    /[^\w.-]/g,
    '_',
  )
  const dir = new Directory(Paths.cache, `fork-video-${Date.now()}`)
  dir.create({intermediates: true})
  try {
    const downloaded = await File.downloadFileAsync(url, dir, {
      idempotent: true,
    })
    const file = new File(dir, `${name}.${videoExtension(downloaded.type)}`)
    if (downloaded.uri !== file.uri) await downloaded.move(file)
    await addToLibrary(file.uri)
  } finally {
    safeDelete(dir.uri)
  }
}

export function useSaveVideo() {
  const s = useForkStrings()
  const [, requestPermission, getPermission] = usePermissions({
    granularPermissions: ['video'],
    // Every post menu mounts this; only ask when something is being saved.
    get: false,
  })

  return useCallback(
    async (
      post: app.bsky.feed.defs.PostView,
      video: app.bsky.embed.video.View,
    ) => {
      if (saving.has(video.cid)) return
      saving.add(video.cid)
      try {
        let permission = await getPermission()
        if (!permission.granted && permission.canAskAgain) {
          permission = await requestPermission()
        }
        if (!permission.granted) {
          Toast.show(s.videoPermission, {type: 'error'})
          return
        }
        Toast.show(s.videoSaving)
        await saveVideo(post, video)
        Toast.show(s.videoSaved, {type: 'success'})
      } catch (e) {
        logger.warn('fork: failed to save video', {safeMessage: e})
        Toast.show(s.videoSaveFailed, {type: 'error'})
      } finally {
        saving.delete(video.cid)
      }
    },
    [getPermission, requestPermission, s],
  )
}
