'use strict'
document.querySelectorAll('[data-i18n]').forEach(function (el) {
  el.textContent = browser.i18n.getMessage(el.getAttribute('data-i18n'))
})
var form = document.getElementById('form')
browser.storage.local.get('defaultMode').then(function (res) {
  var mode = res.defaultMode || 'all'
  var input = form.querySelector('input[value="' + mode + '"]')
  if (input) input.checked = true
})
form.addEventListener('change', function (e) {
  browser.storage.local.set({defaultMode: e.target.value}).then(function () {
    document.getElementById('status').textContent =
      browser.i18n.getMessage('saved')
  })
})
