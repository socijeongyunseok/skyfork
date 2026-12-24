import {didDocumentUrl, mediaExtension, pdsFromDidDocument} from '../video/blob'
import {getPostMedia} from '../video/postVideo'

describe('video blob lookup', () => {
  it('finds the DID document for both kinds of DID', () => {
    expect(didDocumentUrl('did:plc:abc')).toBe(
      'https://plc.directory/did:plc:abc',
    )
    expect(didDocumentUrl('did:web:example.com')).toBe(
      'https://example.com/.well-known/did.json',
    )
    expect(() => didDocumentUrl('did:web:example.com/x')).toThrow()
    expect(() => didDocumentUrl('did:key:z')).toThrow()
  })

  it('picks the PDS out of the services', () => {
    const pds = {
      id: '#atproto_pds',
      type: 'AtprotoPersonalDataServer',
      serviceEndpoint: 'https://pds.example.com/',
    }
    const labeler = {
      id: '#atproto_labeler',
      type: 'AtprotoLabeler',
      serviceEndpoint: 'https://l.example.com',
    }
    expect(pdsFromDidDocument({service: [labeler, pds]})).toBe(
      'https://pds.example.com',
    )
    expect(() => pdsFromDidDocument({service: [labeler]})).toThrow()
    expect(() =>
      pdsFromDidDocument({
        service: [{...pds, serviceEndpoint: 'http://pds.example.com'}],
      }),
    ).toThrow()
  })

  it('names the file by its type', () => {
    expect(mediaExtension('video/quicktime', 'mp4')).toBe('mov')
    expect(mediaExtension('video/mp4; codecs=avc1', 'mp4')).toBe('mp4')
    expect(mediaExtension('', 'mp4')).toBe('mp4')
    expect(mediaExtension('image/gif', 'gif')).toBe('gif')
    expect(mediaExtension(undefined, 'gif')).toBe('gif')
  })
})

describe('getPostMedia', () => {
  const author = {did: 'did:plc:me', handle: 'me.test'} as const
  const other = {did: 'did:plc:other', handle: 'other.test'} as const
  const post = (embed: unknown) => ({
    uri: 'at://did:plc:me/app.bsky.feed.post/1' as const,
    author,
    embed,
  })
  const video = {
    $type: 'app.bsky.embed.video#view',
    cid: 'bafy',
    playlist: 'https://video.test/playlist.m3u8',
  }
  const external = (uri: string) => ({
    $type: 'app.bsky.embed.external#view',
    external: {uri, title: '', description: ''},
  })
  const quoted = (embeds: unknown[]) => ({
    $type: 'app.bsky.embed.record#viewRecord',
    uri: 'at://did:plc:other/app.bsky.feed.post/2',
    author: other,
    embeds,
  })

  it('finds a video, and a GIF uploaded as one', () => {
    expect(getPostMedia(post(video))).toMatchObject({
      kind: 'video',
      isGif: false,
      author,
    })
    expect(getPostMedia(post({...video, presentation: 'gif'}))).toMatchObject({
      kind: 'video',
      isGif: true,
    })
  })

  it('finds a GIF picked in the composer, but no other link', () => {
    expect(
      getPostMedia(
        post(
          external('https://media.tenor.com/abcAAAAC/cat.gif?hh=200&ww=300'),
        ),
      ),
    ).toMatchObject({
      kind: 'gifLink',
      url: 'https://t.gifs.bsky.app/abcAAAAM/cat.gif',
    })
    expect(
      getPostMedia(post(external('https://example.com/cat.gif'))),
    ).toBeUndefined()
  })

  it('looks into a quoted post, and keeps track of whose video it is', () => {
    const quote = {
      $type: 'app.bsky.embed.record#view',
      record: quoted([video]),
    }
    expect(getPostMedia(post(quote))).toMatchObject({
      kind: 'video',
      uri: 'at://did:plc:other/app.bsky.feed.post/2',
      author: other,
    })
    expect(
      getPostMedia(
        post({
          $type: 'app.bsky.embed.recordWithMedia#view',
          media: {$type: 'app.bsky.embed.images#view', images: []},
          record: quote,
        }),
      ),
    ).toMatchObject({author: other})
  })

  it('prefers the video in the post itself', () => {
    expect(
      getPostMedia(
        post({
          $type: 'app.bsky.embed.recordWithMedia#view',
          media: video,
          record: {record: quoted([video])},
        }),
      ),
    ).toMatchObject({author})
  })

  it('finds nothing in posts without one', () => {
    expect(getPostMedia(post(undefined))).toBeUndefined()
    expect(
      getPostMedia(
        post({$type: 'app.bsky.embed.record#view', record: quoted([])}),
      ),
    ).toBeUndefined()
  })
})
