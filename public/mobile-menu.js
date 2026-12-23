;(function () {
  var openBtn = document.querySelector('[data-menu-toggle]')
  var overlay = document.querySelector('[data-mobile-menu]')
  if (!openBtn || !overlay) return

  var closeBtn = overlay.querySelector('[data-menu-close]')
  var menuLinks = overlay.querySelectorAll('a')
  var desktopQuery = window.matchMedia('(min-width: 48rem)')
  var isOpen = false

  function getFocusable() {
    return Array.prototype.slice.call(
      overlay.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    )
  }

  function setMenuOpen(open, restoreFocus) {
    if (isOpen === open) return
    isOpen = open
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false')
    if (open) {
      overlay.removeAttribute('hidden')
      document.body.style.overflow = 'hidden'
      if (closeBtn) {
        closeBtn.focus()
      } else {
        var items = getFocusable()
        if (items.length > 0) items[0].focus()
      }
    } else {
      overlay.setAttribute('hidden', '')
      document.body.style.overflow = ''
      if (restoreFocus) openBtn.focus()
    }
  }

  openBtn.addEventListener('click', function () {
    setMenuOpen(!isOpen, false)
  })

  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      setMenuOpen(false, true)
    })
  }

  menuLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false, false)
    })
  })

  document.addEventListener('keydown', function (event) {
    if (!isOpen) return

    if (event.key === 'Escape') {
      event.preventDefault()
      setMenuOpen(false, true)
      return
    }

    if (event.key === 'Tab') {
      var focusable = getFocusable()
      if (focusable.length === 0) return
      var first = focusable[0]
      var last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  })

  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener('change', function (event) {
      if (event.matches && isOpen) {
        setMenuOpen(false, false)
      }
    })
  }
})()
