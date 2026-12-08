// Runs in <head> so the right theme is applied before first paint.
(function () {
  var t = null;
  try { t = localStorage.getItem('zc-theme'); } catch (e) {}
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
})();
