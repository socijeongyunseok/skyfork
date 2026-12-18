/*
 * Isolated-world content script: reads the default view from extension
 * storage, draws the All / Own posts / Reposts switch under the profile tab
 * bar, and asks the app to reload the Posts tab when the view changes.
 */
;(function () {
  'use strict'
  var html = document.documentElement
  var MODES = ['all', 'authored', 'reposts']
  var LABEL_KEYS = {all: 'modeAll', authored: 'modeAuthored', reposts: 'modeReposts'}
  // The app's own (Lingui) translations of the "Posts" tab, used to find it.
  var POSTS_TAB_LABELS = [
    'Posts', '게시물', '投稿', 'Beiträge', 'Publicaciones', 'Publications',
    'Post', 'Posty', 'Postagens', 'Publicações', 'Посты', '帖子', '貼文',
  ]
  var BAR_ID = 'skyfork-mode-bar'
  var feedRequests = 0
  var userChoseMode = false

  function t(key) {
    try {
      return browser.i18n.getMessage(key) || key
    } catch (e) {
      return key
    }
  }

  function currentMode() {
    var v = html.getAttribute('data-skyfork-mode')
    return MODES.indexOf(v) >= 0 ? v : 'all'
  }

  window.addEventListener('skyfork:feed-request', function () {
    feedRequests++
  })

  // ---- default view ------------------------------------------------------
  browser.storage.local.get('defaultMode').then(function (res) {
    var def = MODES.indexOf(res.defaultMode) >= 0 ? res.defaultMode : 'all'
    html.setAttribute('data-skyfork-default', def)
    if (!html.hasAttribute('data-skyfork-mode')) {
      html.setAttribute('data-skyfork-mode', def)
    } else if (!userChoseMode && currentMode() !== def && feedRequests > 0) {
      // The first profile request beat storage; redo it in the default view.
      setMode(def)
    }
  })

  // ---- refresh -----------------------------------------------------------
  function findPostsTab() {
    for (var i = 0; i < POSTS_TAB_LABELS.length; i++) {
      var text = document.querySelector(
        '[data-testid="profilePager-' + POSTS_TAB_LABELS[i] + '"]',
      )
      var tab = text && text.closest('[role="tab"]')
      if (tab) return tab
    }
    return null
  }

  /*
   * Pressing a tab selects it; pressing the selected tab again makes the app
   * scroll it to the top and invalidate its query, so the Posts feed is
   * fetched again through page.js in the new mode. If that cannot be done or
   * no request follows, reload the page (the mode is kept for this tab).
   */
  function refreshPostsFeed() {
    var before = feedRequests
    var tab = findPostsTab()
    if (tab) {
      tab.click()
      setTimeout(function () {
        tab.click()
      }, 250)
    }
    setTimeout(function () {
      if (feedRequests === before) {
        sessionStorage.setItem('skyfork-mode', currentMode())
        location.reload()
      }
    }, 2500)
  }

  function setMode(mode) {
    html.setAttribute('data-skyfork-mode', mode)
    render()
    refreshPostsFeed()
  }

  // Restore the mode across the fallback reload above.
  var kept = sessionStorage.getItem('skyfork-mode')
  if (kept) {
    sessionStorage.removeItem('skyfork-mode')
    if (MODES.indexOf(kept) >= 0) {
      userChoseMode = true
      html.setAttribute('data-skyfork-mode', kept)
    }
  }

  // ---- UI ----------------------------------------------------------------
  function isProfilePage() {
    var parts = location.pathname.split('/').filter(Boolean)
    return parts[0] === 'profile' && parts.length === 2
  }

  function render() {
    var bar = document.getElementById(BAR_ID)
    if (!bar) return
    var mode = currentMode()
    Array.prototype.forEach.call(bar.children, function (b) {
      var on = b.getAttribute('data-mode') === mode
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
      b.style.fontWeight = on ? '700' : '500'
      b.style.opacity = on ? '1' : '0.7'
      b.style.borderColor = on ? 'currentColor' : 'transparent'
    })
  }

  function ensureBar() {
    var tablist = document.querySelector('[data-testid="profilePager"]')
    var existing = document.getElementById(BAR_ID)
    if (!isProfilePage() || !tablist) {
      if (existing) existing.remove()
      return
    }
    if (existing && existing.previousElementSibling === tablist) return
    if (existing) existing.remove()

    var style = getComputedStyle(tablist)
    var bar = document.createElement('div')
    bar.id = BAR_ID
    bar.setAttribute('role', 'group')
    bar.setAttribute('aria-label', t('groupLabel'))
    bar.style.cssText =
      'display:flex;gap:6px;padding:6px 12px;font:14px/1.2 inherit;' +
      'background:' + style.backgroundColor + ';color:' + style.color + ';' +
      'border-bottom:1px solid rgba(127,127,127,.25)'
    MODES.forEach(function (mode) {
      var b = document.createElement('button')
      b.type = 'button'
      b.textContent = t(LABEL_KEYS[mode])
      b.setAttribute('data-mode', mode)
      b.style.cssText =
        'all:unset;cursor:pointer;padding:4px 10px;border-radius:999px;' +
        'border:1px solid transparent;color:inherit;font-family:inherit'
      b.addEventListener('click', function () {
        if (currentMode() === mode) return
        userChoseMode = true
        setMode(mode)
      })
      bar.appendChild(b)
    })
    tablist.insertAdjacentElement('afterend', bar)
    render()
  }

  var scheduled = false
  new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      if (records[i].type === 'attributes') render()
    }
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(function () {
      scheduled = false
      ensureBar()
    })
  }).observe(html, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-skyfork-mode'],
  })
  ensureBar()
})()
