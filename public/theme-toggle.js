(function () {
  var STORAGE_KEY = 'color-scheme';
  var meta = document.querySelector('meta[name="color-scheme"]');
  var toggleBtns = document.querySelectorAll('[data-theme-toggle]');
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredScheme() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function applyScheme(scheme) {
    var root = document.documentElement;
    if (scheme === 'light' || scheme === 'dark') {
      root.setAttribute('data-theme', scheme);
      root.style.colorScheme = scheme;
      if (meta) meta.setAttribute('content', scheme);
    } else {
      root.removeAttribute('data-theme');
      root.style.colorScheme = '';
      if (meta) meta.setAttribute('content', 'light dark');
    }
  }

  toggleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var systemScheme = darkQuery.matches ? 'dark' : 'light';
      var currentRendered = getStoredScheme() || systemScheme;
      var targetScheme = currentRendered === 'dark' ? 'light' : 'dark';

      try {
        if (targetScheme === systemScheme) {
          localStorage.removeItem(STORAGE_KEY);
          applyScheme(null);
        } else {
          localStorage.setItem(STORAGE_KEY, targetScheme);
          applyScheme(targetScheme);
        }
      } catch (e) {
        applyScheme(targetScheme);
      }
    });
  });

  window.addEventListener('storage', function (event) {
    if (event.key !== STORAGE_KEY) return;
    applyScheme(getStoredScheme());
  });
})();
