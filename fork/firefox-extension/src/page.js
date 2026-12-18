/*
 * Runs in the page (MAIN world) at document_start, before bsky.app's own
 * scripts. Wraps window.fetch so that the profile "Posts" request
 * (getAuthorFeed with filter=posts_and_author_threads) is answered with only
 * own posts or only plain reposts, depending on the current mode.
 *
 * State is shared with the isolated content script through attributes on
 * <html>, which both worlds can read synchronously:
 *   data-skyfork-mode     all | authored | reposts   (current)
 *   data-skyfork-default  all | authored | reposts   (from options)
 * The page script also dispatches `skyfork:feed-request` after each filtered
 * request so the content script knows a refresh took effect.
 *
 * Nothing leaves the page: the only requests made are the same API requests
 * bsky.app would make, to the same host, with the same headers.
 */
;(function () {
  'use strict'
  var core = window.__skyforkCore
  if (!core || window.__skyforkFetchWrapped) return
  Object.defineProperty(window, '__skyforkFetchWrapped', {value: true})

  var html = document.documentElement
  var originalFetch = window.fetch
  var lastActor = null
  var MODES = {all: 1, authored: 1, reposts: 1}

  function attr(name, fallback) {
    var v = html.getAttribute(name)
    return MODES[v] ? v : fallback
  }

  function isProfilePostsRequest(url) {
    return (
      /\/xrpc\/app\.bsky\.feed\.getAuthorFeed$/.test(url.pathname) &&
      url.searchParams.get('filter') === 'posts_and_author_threads'
    )
  }

  async function wrappedFetch(input, init) {
    var request
    try {
      request = new Request(input, init)
    } catch (e) {
      return originalFetch.apply(this, arguments)
    }
    var url = new URL(request.url, location.href)
    if (request.method !== 'GET' || !isProfilePostsRequest(url)) {
      return originalFetch.call(window, request)
    }

    var actor = url.searchParams.get('actor')
    // Opening another profile starts again from the default view.
    if (actor !== lastActor) {
      lastActor = actor
      html.setAttribute(
        'data-skyfork-mode',
        attr('data-skyfork-default', 'all'),
      )
    }
    var mode = attr('data-skyfork-mode', 'all')
    window.dispatchEvent(new CustomEvent('skyfork:feed-request'))
    if (mode === 'all') return originalFetch.call(window, request)

    var result = await core.collectPage({
      mode: mode,
      actor: actor,
      limit: Number(url.searchParams.get('limit')) || 50,
      cursor: url.searchParams.get('cursor') || undefined,
      fetchPage: async function (cursor, limit) {
        var u = new URL(url.href)
        u.searchParams.set('limit', String(limit))
        if (cursor) u.searchParams.set('cursor', cursor)
        else u.searchParams.delete('cursor')
        var res = await originalFetch.call(window, new Request(u.href, request))
        if (!res.ok) return {ok: false, response: res}
        return {ok: true, data: await res.json()}
      },
    })
    if (!result.ok) return result.response
    return new Response(JSON.stringify(result.data), {
      status: 200,
      headers: {'content-type': 'application/json; charset=utf-8'},
    })
  }

  window.fetch = wrappedFetch
})()
