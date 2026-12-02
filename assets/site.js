// Spark Sweep Ltd. — shared behaviour
(function () {
  document.documentElement.classList.add('js');

  var nav = document.querySelector('.nav');
  var fill = document.querySelector('.track-fill');
  var icon = document.querySelector('.track-icon');
  var track = document.querySelector('.track');

  function onScroll() {
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('scrolled', y > 20);
    if (track && fill && icon) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      var h = track.clientHeight;
      fill.style.height = (p * h) + 'px';
      icon.style.top = (p * h) + 'px';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Scroll reveals (content stays visible if IntersectionObserver is missing)
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
