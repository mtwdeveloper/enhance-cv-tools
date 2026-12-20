(function () {
  try {
    var saved = localStorage.getItem('color-scheme');
    if (saved === 'light' || saved === 'dark') {
      var root = document.documentElement;
      root.setAttribute('data-theme', saved);
      root.style.colorScheme = saved;
      var meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute('content', saved);
    }
  } catch (e) {}
})();
