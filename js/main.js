// On touch screens there is no hover, so a photograph turns to colour
// while it sits in the middle of the screen and goes back to grayscale
// once it scrolls away.
(function () {
  var touch = window.matchMedia('(hover: none)').matches;
  if (!touch || !('IntersectionObserver' in window)) return;
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      entry.target.classList.toggle('is-revealed', entry.isIntersecting);
    });
  }, { rootMargin: '-30% 0px -30% 0px', threshold: 0 });
  document.querySelectorAll('.photo').forEach(function (el) { revealObserver.observe(el); });
})();

// The masthead takes the colour of the section underneath it, and shows
// the small name once the big name on the cover has scrolled away.
(function () {
  var bar = document.querySelector('.masthead');
  if (!bar) return;
  var bigName = document.querySelector('.cover__name');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main .paper, main .ink, .footer'));
  function update() {
    var y = bar.offsetHeight;
    var onInk = false;
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) onInk = s.classList.contains('ink');
    });
    bar.classList.toggle('on-ink', onInk);
    if (bigName) bar.classList.toggle('show-mark', bigName.getBoundingClientRect().bottom < y);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
