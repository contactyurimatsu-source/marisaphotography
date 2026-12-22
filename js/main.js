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

// ---------------------------------------------------------------
// Photo viewer: click (or Enter on) any photo that has data-series
// to see it larger, in colour, with its story beside it and the rest
// of its series underneath. The text comes from #series-data.
// ---------------------------------------------------------------
(function () {
  var dataEl = document.getElementById('series-data');
  if (!dataEl) return;
  var series;
  try { series = JSON.parse(dataEl.textContent); } catch (e) { return; }

  // interface words in the page's language (English or German)
  var de = (document.documentElement.lang || '').indexOf('de') === 0;
  var T = de
    ? { viewer: 'Fotoansicht', prev: 'Zurück', prevL: 'Vorheriges Foto', next: 'Weiter', nextL: 'Nächstes Foto', close: 'Schließen', photo: 'Foto', of: ' von ', seeAll: function (n) { return 'Alle ' + n + ' Fotos ansehen'; }, larger: 'Größer ansehen: ' }
    : { viewer: 'Photo viewer', prev: 'Previous', prevL: 'Previous photo', next: 'Next', nextL: 'Next photo', close: 'Close', photo: 'Photo', of: ' of ', seeAll: function (n) { return 'See all ' + n + ' photos'; }, larger: 'View larger: ' };

  var dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', T.viewer);
  dlg.innerHTML =
    '<div class="lb__stage">' +
      '<img class="lb__img" alt="">' +
      '<button class="lb__nav lb__nav--prev" type="button" aria-label="' + T.prevL + '">' + T.prev + '</button>' +
      '<button class="lb__nav lb__nav--next" type="button" aria-label="' + T.nextL + '">' + T.next + '</button>' +
    '</div>' +
    '<aside class="lb__info">' +
      '<button class="lb__close" type="button">' + T.close + '</button>' +
      '<p class="lb__kicker"></p>' +
      '<h2 class="lb__title"></h2>' +
      '<p class="lb__place"></p>' +
      '<p class="lb__client"></p>' +
      '<p class="lb__caption"></p>' +
      '<p class="lb__count"></p>' +
      '<p class="lb__text"></p>' +
      '<div class="lb__thumbs" role="list"></div>' +
    '</aside>';
  document.body.appendChild(dlg);

  var q = function (s) { return dlg.querySelector(s); };
  var img = q('.lb__img'), thumbs = q('.lb__thumbs');
  var current = null, index = 0;

  function show(key, i) {
    var s = series[key];
    if (!s || !s.photos || !s.photos.length) return;
    var n = s.photos.length;
    index = (i + n) % n;
    var p = s.photos[index];
    if (current !== key) {
      current = key;
      q('.lb__kicker').textContent = s.kicker || '';
      q('.lb__title').textContent = s.title || '';
      q('.lb__place').textContent = s.place || '';
      q('.lb__client').textContent = s.client || '';
      q('.lb__client').hidden = !s.client;
      q('.lb__text').textContent = s.text || '';
      thumbs.innerHTML = '';
      s.photos.forEach(function (ph, k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lb__thumb';
        b.setAttribute('role', 'listitem');
        b.setAttribute('aria-label', T.photo + ' ' + (k + 1) + ': ' + (ph.caption || ph.alt || ''));
        var t = document.createElement('img');
        t.src = ph.src; t.alt = ''; t.loading = 'lazy';
        b.appendChild(t);
        b.addEventListener('click', function () { show(current, k); });
        thumbs.appendChild(b);
      });
    }
    img.src = p.src;
    img.alt = p.alt || '';
    q('.lb__caption').textContent = p.caption || '';
    q('.lb__count').textContent = (index + 1) + T.of + n;
    var single = n < 2;
    q('.lb__nav--prev').hidden = single;
    q('.lb__nav--next').hidden = single;
    thumbs.hidden = single;
    Array.prototype.forEach.call(thumbs.children, function (b, k) {
      b.setAttribute('aria-current', k === index ? 'true' : 'false');
    });
  }

  function open(key, i) {
    current = null;
    show(key, i);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('lb-open');
  }
  function close() {
    if (dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
  }
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('lb-open'); });

  q('.lb__close').addEventListener('click', close);
  q('.lb__nav--prev').addEventListener('click', function () { show(current, index - 1); });
  q('.lb__nav--next').addEventListener('click', function () { show(current, index + 1); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { show(current, index - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { show(current, index + 1); e.preventDefault(); }
  });
  // click on the dark area around the photo closes the viewer
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb__stage')) close(); });

  // swipe on phones
  var x0 = null;
  q('.lb__stage').addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  q('.lb__stage').addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(current, dx < 0 ? index + 1 : index - 1);
  });

  // "See all photos" buttons: open the series at its first photo, and say how many there are
  document.querySelectorAll('[data-open-series]').forEach(function (b) {
    var key = b.getAttribute('data-open-series');
    if (!series[key]) { b.hidden = true; return; }
    b.textContent = T.seeAll(series[key].photos.length);
    b.addEventListener('click', function () { open(key, 0); });
  });

  // make every photo with a series open the viewer
  document.querySelectorAll('img[data-series]').forEach(function (el) {
    var box = el.closest('.photo') || el;
    box.classList.add('is-zoomable');
    box.setAttribute('role', 'button');
    box.setAttribute('tabindex', '0');
    box.setAttribute('aria-label', T.larger + (el.alt || T.photo));
    var go = function () { open(el.getAttribute('data-series'), parseInt(el.getAttribute('data-index') || '0', 10)); };
    box.addEventListener('click', go);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
})();
