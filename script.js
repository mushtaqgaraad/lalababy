/* ===== 1. EFFECTS: progress bar, mouse parallax, floating hearts, 3D tilt, scroll pop-in ===== */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var hero = document.querySelector('.hero');
  var art = document.querySelector('.hero .art');
  var h1 = document.querySelector('.hero h1');
  var header = document.querySelector('header');

  // Scroll progress bar + header shadow
  var bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    header.classList.toggle('stuck', scrollY > 20);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  // Hero: background-ka, ilmaha iyo qoraalka way raacaan mouse-ka (3D)
  var bg = document.querySelector('.hero-bg');
  hero.addEventListener('mousemove', function (e) {
    var r = hero.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - 0.5;
    var y = (e.clientY - r.top) / r.height - 0.5;
    if (bg) {
      bg.style.translate = (x * -30) + 'px ' + (y * -20) + 'px';
      bg.style.rotate = (-y) + ' ' + x + ' 0 ' + (Math.hypot(x, y) * 8) + 'deg';
    }
    if (art) {
      art.style.translate = (x * -40) + 'px ' + (y * -25) + 'px';
      art.style.rotate = (x * 4) + 'deg';
    }
    if (h1) h1.style.translate = (x * 14) + 'px ' + (y * 10) + 'px';
  });
  hero.addEventListener('mouseleave', function () {
    if (bg) { bg.style.translate = ''; bg.style.rotate = ''; }
    if (art) { art.style.translate = ''; art.style.rotate = ''; }
    if (h1) h1.style.translate = '';
  });

  // Floating hearts and sparkles in the hero
  var symbols = ['♡', '✨', '☁️', '🎀', '⭐'];
  setInterval(function () {
    if (document.hidden) return;
    var s = document.createElement('span');
    s.className = 'bub';
    s.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = (14 + Math.random() * 22) + 'px';
    s.style.animationDuration = (6 + Math.random() * 5) + 's';
    hero.appendChild(s);
    setTimeout(function () { s.remove(); }, 11000);
  }, 900);

  // 3D tilt toward the mouse on cards, banners and circles
  document.querySelectorAll('.p, .ban, .cats .c').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = 'transform .1s';
      el.style.transform = 'perspective(800px) rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 14) + 'deg) translateY(-6px) scale(1.03)';
    });
    el.addEventListener('mouseleave', function () {
      el.style.transition = 'transform .5s';
      el.style.transform = '';
    });
  });

  // Items pop in one after another while scrolling
  var items = document.querySelectorAll('.head, .sub, .cats a, .p, .ban, .f, .r, .news .wrap > *, footer .wrap > div');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('in');
      io.unobserve(el);
      setTimeout(function () {
        el.classList.remove('rv', 'in');
        el.style.transitionDelay = '';
      }, 1100);
    });
  }, { threshold: 0.15 });
  items.forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.transitionDelay = (i % 7) * 80 + 'ms';
    el.classList.add('rv');
    io.observe(el);
  });
})();

/*PRODUCTS SLIDER */
(function () {
  var track = document.querySelector('.prods');
  if (!track) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GAP = 18, cur = 0, timer;
  var dots = document.createElement('div');
  dots.className = 'dots dots-prods';
  track.after(dots);

  function step() { return track.clientWidth + GAP; }
  function pages() { return Math.max(1, Math.round((track.scrollWidth + GAP) / step())); }
  function mark() {
    cur = Math.min(pages() - 1, Math.round(track.scrollLeft / step()));
    [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === cur); });
  }
  function go(i) { track.scrollTo({ left: i * step(), behavior: 'smooth' }); }
  function start() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(function () { go((cur + 1) % pages()); }, 3500);
  }
  function build() {
    dots.innerHTML = '';
    for (var i = 0; i < pages(); i++) {
      (function (i) {
        var d = document.createElement('span');
        d.onclick = function () { go(i); start(); };
        dots.appendChild(d);
      })(i);
    }
    mark();
  }
  track.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true });
  track.addEventListener('mouseenter', function () { clearInterval(timer); });
  track.addEventListener('mouseleave', start);
  track.addEventListener('touchstart', function () { clearInterval(timer); }, { passive: true });
  track.addEventListener('touchend', function () { setTimeout(start, 4000); }, { passive: true });
  addEventListener('resize', build);
  build();
  start();
})();

/*BANNER */
(function () {
  var box = document.querySelector('.deals');
  if (!box) return;
  var pairs = box.querySelectorAll('.pair');
  if (pairs.length < 2) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, timer;
  box.classList.add('js');
  var dots = document.createElement('div');
  dots.className = 'dots';
  pairs.forEach(function (p, i) {
    var d = document.createElement('span');
    d.onclick = function () { show(i); start(); };
    dots.appendChild(d);
  });
  box.appendChild(dots);

  function show(i) {
    cur = i;
    pairs.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === i); });
  }
  function start() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(function () { show((cur + 1) % pairs.length); }, 5000);
  }
  box.addEventListener('mouseenter', function () { clearInterval(timer); });
  box.addEventListener('mouseleave', start);
  show(0);
  start();
})();

 
