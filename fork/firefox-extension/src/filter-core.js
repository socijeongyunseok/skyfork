/*
 * Shared filtering logic. Mirrors src/fork/profileFilters.ts and
 * src/fork/ForkFilteredAuthorFeedAPI.ts in the app.
 *
 * Loaded into the page (MAIN world) before page.js, and required directly by
 * the Node tests in ../test.
 */
;(function (root) {
  'use strict'

  var REPOST = 'app.bsky.feed.defs#reasonRepost'
  var SERVER_PAGE_SIZE = 100
  var MAX_REQUESTS_PER_PAGE = 20

  function isDid(actor) {
    return typeof actor === 'string' && actor.indexOf('did:') === 0
  }

  function isAuthored(item, actor) {
    if (!item || !item.post) return false
    if (item.reason) return false // reposts and pins
    if (item.reply) return false
    var record = item.post.record
    if (record && record.reply) return false
    if (isDid(actor) && item.post.author && item.post.author.did !== actor) {
      return false
    }
    return true // includes quote posts
  }

  function isPlainRepost(item, actor) {
    var reason = item && item.reason
    if (!reason || reason.$type !== REPOST) return false
    if (isDid(actor) && reason.by && reason.by.did !== actor) return false
    return true
  }

  function matches(mode, item, actor) {
    if (mode === 'authored') return isAuthored(item, actor)
    if (mode === 'reposts') return isPlainRepost(item, actor)
    return true
  }

  /**
   * Collect one client page for `mode`, following the server cursor through
   * pages that contain no match.
   *
   * @param fetchPage async (cursor, limit) => {ok, data?, response?}
   * @returns {ok: true, data: {feed, cursor}} or {ok: false, response}
   */
  async function collectPage(opts) {
    var mode = opts.mode
    var actor = opts.actor
    var wanted = Math.max(1, Math.ceil((opts.limit || 50) / 2))
    var cursor = opts.cursor
    var seen = {}
    var feed = []
    for (var requests = 1; ; requests++) {
      var res = await opts.fetchPage(cursor, SERVER_PAGE_SIZE)
      if (!res.ok) {
        // First request failed: let the app see the real error. Later
        // failures: hand back what we have and resume from here next time.
        if (requests === 1) return res
        return {ok: true, data: {feed: feed, cursor: cursor}}
      }
      var data = res.data || {}
      var items = data.feed || []
      for (var i = 0; i < items.length; i++) {
        if (matches(mode, items[i], actor)) feed.push(items[i])
      }
      var next = data.cursor
      if (!next || items.length === 0 || next === cursor || seen[next]) {
        return {ok: true, data: {feed: feed, cursor: undefined}}
      }
      seen[next] = true
      cursor = next
      if (feed.length >= wanted || requests >= MAX_REQUESTS_PER_PAGE) {
        return {ok: true, data: {feed: feed, cursor: cursor}}
      }
    }
  }

  var api = {
    isAuthored: isAuthored,
    isPlainRepost: isPlainRepost,
    matches: matches,
    collectPage: collectPage,
    SERVER_PAGE_SIZE: SERVER_PAGE_SIZE,
    MAX_REQUESTS_PER_PAGE: MAX_REQUESTS_PER_PAGE,
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = api
  } else {
    Object.defineProperty(root, '__skyforkCore', {value: api})
  }
})(typeof globalThis !== 'undefined' ? globalThis : this)
