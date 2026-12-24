// node --test fork/firefox-extension/test/*.test.mjs
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import path from 'node:path'
import {test} from 'node:test'
import {fileURLToPath} from 'node:url'
import vm from 'node:vm'

const require = createRequire(import.meta.url)
const dir = path.dirname(fileURLToPath(import.meta.url))
const core = require('../src/filter-core.js')

const ME = 'did:plc:me'
let n = 0
function item(kind) {
  n++
  const post = {
    uri: `at://${ME}/app.bsky.feed.post/${n}`,
    author: {did: kind === 'repost' ? 'did:plc:other' : ME},
    record: {text: kind, ...(kind === 'reply' ? {reply: {}} : {})},
  }
  const it = {post}
  if (kind === 'repost')
    it.reason = {$type: 'app.bsky.feed.defs#reasonRepost', by: {did: ME}}
  if (kind === 'pin') it.reason = {$type: 'app.bsky.feed.defs#reasonPin'}
  if (kind === 'reply') it.reply = {}
  return it
}

test('classification matches the app', () => {
  assert.equal(core.isAuthored(item('post'), ME), true)
  assert.equal(core.isAuthored(item('quote'), ME), true)
  assert.equal(core.isAuthored(item('reply'), ME), false)
  assert.equal(core.isAuthored(item('repost'), ME), false)
  assert.equal(core.isAuthored(item('pin'), ME), false)
  assert.equal(core.isPlainRepost(item('repost'), ME), true)
  assert.equal(core.isPlainRepost(item('quote'), ME), false)
})

/* ---- page.js against a fake server ------------------------------------ */

function loadPage(pages) {
  const attrs = {}
  const calls = []
  const window = {
    location: new URL('https://bsky.app/profile/me.test'),
    document: {
      documentElement: {
        getAttribute: k => (k in attrs ? attrs[k] : null),
        setAttribute: (k, v) => (attrs[k] = String(v)),
      },
    },
    dispatchEvent() {},
    CustomEvent: class {},
    Request,
    Response,
    URL,
    fetch: async req => {
      const u = new URL(req.url)
      calls.push(Object.fromEntries(u.searchParams))
      assert.equal(req.headers.get('authorization'), 'Bearer t')
      const i = Number(u.searchParams.get('cursor') || 0)
      return new Response(
        JSON.stringify({
          feed: pages[i] || [],
          cursor: i + 1 < pages.length ? String(i + 1) : undefined,
        }),
        {headers: {'content-type': 'application/json'}},
      )
    },
  }
  window.window = window
  const ctx = vm.createContext(window)
  for (const f of ['filter-core.js', 'page.js']) {
    vm.runInContext(fs.readFileSync(path.join(dir, '../src', f), 'utf8'), ctx)
  }
  return {window, attrs, calls}
}

const API =
  'https://pds.example/xrpc/app.bsky.feed.getAuthorFeed?actor=did%3Aplc%3Ame&filter=posts_and_author_threads&includePins=true&limit=30'
const init = {headers: {authorization: 'Bearer t'}}

test('mode all passes the request through untouched', async () => {
  const {window, calls} = loadPage([[item('repost'), item('post')]])
  const res = await window.fetch(API, init)
  const body = await res.json()
  assert.equal(body.feed.length, 2)
  assert.equal(calls[0].limit, '30')
})

test('authored mode skips pages with no own posts and keeps the cursor', async () => {
  const reposts = () => Array.from({length: 100}, () => item('repost'))
  const {window, attrs, calls} = loadPage([
    reposts(),
    reposts(),
    [item('post'), item('reply'), item('quote')],
    [item('post')],
  ])
  attrs['data-skyfork-default'] = 'authored'
  // limit=2 -> one match is enough for a page
  const small = API.replace('limit=30', 'limit=2')
  let body = await (await window.fetch(small, init)).json()
  assert.deepEqual(
    body.feed.map(i => i.post.record.text),
    ['post', 'quote'],
  )
  assert.equal(body.cursor, '3')
  assert.equal(calls.length, 3)
  assert.equal(calls[0].limit, '100')

  body = await (await window.fetch(small + '&cursor=3', init)).json()
  assert.equal(body.feed.length, 1)
  assert.equal(body.cursor, undefined)
})

test('reposts mode, and other endpoints are left alone', async () => {
  const {window, attrs} = loadPage([[item('post'), item('repost')]])
  attrs['data-skyfork-default'] = 'reposts'
  const body = await (await window.fetch(API, init)).json()
  assert.equal(body.feed.length, 1)
  assert.ok(body.feed[0].reason)

  const media = API.replace('posts_and_author_threads', 'posts_with_media')
  const all = await (await window.fetch(media, init)).json()
  assert.equal(all.feed.length, 2)
})

test('another profile resets to the default view', async () => {
  const {window, attrs} = loadPage([[item('post'), item('repost')]])
  attrs['data-skyfork-default'] = 'all'
  await window.fetch(API, init)
  attrs['data-skyfork-mode'] = 'reposts' // user switched
  let body = await (await window.fetch(API, init)).json()
  assert.equal(body.feed.length, 1)
  body = await (
    await window.fetch(API.replace('did%3Aplc%3Ame', 'did%3Aplc%3Ab'), init)
  ).json()
  assert.equal(attrs['data-skyfork-mode'], 'all')
  assert.equal(body.feed.length, 2)
})

test('manifest asks for no host permissions', () => {
  const m = JSON.parse(
    fs.readFileSync(path.join(dir, '../manifest.json'), 'utf8'),
  )
  assert.deepEqual(m.permissions, ['storage'])
  assert.equal(m.host_permissions, undefined)
  for (const cs of m.content_scripts)
    assert.deepEqual(cs.matches, ['https://bsky.app/*'])
})
