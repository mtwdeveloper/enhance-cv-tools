;(function () {
  if (!('serviceWorker' in navigator)) return
  var protocol = window.location.protocol
  var host = window.location.hostname
  var isSecure = protocol === 'https:' || host === 'localhost' || host === '127.0.0.1'
  if (!isSecure) return

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {
      // Fallo silencioso: la web sigue funcionando con normalidad online
    })
  })
})()
