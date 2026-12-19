/* Portofolio Fathir 2027 — reveal, counter, nav, kalender, priority, video, link-in-bio, kursor */
(function() {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(id) { return document.getElementById(id); };
  var all = function(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };

  // counter: angka naik sekali pas kelihatan
  function fmt(v, dec, suf) { return v.toFixed(dec).replace('.', ',') + suf; }
  function count(el) {
    if (el._done) return;
    el._done = true;
    var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = fmt(to, dec, suf); return; }
    var t0 = null, dur = 1800;
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 4)), dec, suf);
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  if (!reduce) all('[data-count]').forEach(function(el) { el.textContent = fmt(0, +(el.dataset.dec || 0), el.dataset.suffix || ''); });

  // reveal: sekali jalan
  var io = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.dataset.count) count(e.target);
      all('[data-count]', e.target).forEach(count);
      io.unobserve(e.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  all('.rv, [data-count], .netwin, .tlmore').forEach(function(el) { io.observe(el); });

  // lightbox kalender asli
  var lbx = $('lb'), calImg = $('calImg'), calOpen = $('calOpen'), lbClose = $('lbClose');
  function openLb() {
    calImg.src = calOpen.dataset.full;
    calImg.parentNode.scrollLeft = 0;
    lbx.classList.add('open');
    lbx.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLb() {
    lbx.classList.remove('open');
    lbx.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    calOpen.focus();
  }
  if (calOpen) calOpen.addEventListener('click', openLb);
  lbx.addEventListener('click', function(e) { if (e.target !== calImg) closeLb(); });
  document.addEventListener('keydown', function(e) {
    if (!lbx.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'Tab') { e.preventDefault(); lbClose.focus(); }
  });

  // kalender: semua kegiatan awalnya numpuk berantakan, rapi ke slot harinya pas discroll
  var calStage = $('calStage'),
    calEvs = calStage ? all('.ev, .pev', calStage) : [],
    calMeta = [], calCur = reduce ? 1 : 0, calTgt = calCur, calRun = false;
  function calRand(i, k) { var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  function calMeasure() {
    if (!calStage) return;
    var small = window.innerWidth <= 760, sw = calStage.clientWidth, sh = calStage.clientHeight;
    calEvs.forEach(function(e) { e.style.transform = ''; });
    calMeta = calEvs.map(function(e, i) {
      var w = e.offsetWidth, h = e.offsetHeight;
      if (!w) return null;
      var x = 0, y = 0, n = e;
      while (n && n !== calStage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      var pev = e.classList.contains('pev'),
        sx = pev ? 1.8 : small ? 2.4 : 1, sy = pev ? 1.8 : small ? 1.4 : 1,
        cx = w * sx / 2 + calRand(i, 1) * (sw - w * sx),
        cy = h * sy / 2 + calRand(i, 2) * (sh - h * sy);
      return { x: cx - (x + w / 2), y: cy - (y + h / 2), a: (calRand(i, 3) - .5) * 70, sx: sx, sy: sy,
        d: (+(e.dataset.i || e.parentNode.dataset.i) + calRand(i, 4)) / 42 * .5 };
    });
  }
  function calDraw(p) {
    if (!calStage) return;
    calStage.style.setProperty('--cp', p.toFixed(3));
    if (p >= 1) calStage.classList.add('settled');
    calEvs.forEach(function(e, i) {
      var m = calMeta[i];
      if (!m) return;
      var l = Math.min(Math.max((p - m.d) / .5, 0), 1), r = Math.pow(1 - l, 3);
      e.style.transform = l >= 1 ? '' : 'translate(' + (m.x * r).toFixed(1) + 'px,' + (m.y * r).toFixed(1) + 'px) rotate(' + (m.a * r).toFixed(1) + 'deg) scale(' + (1 + (m.sx - 1) * r).toFixed(3) + ',' + (1 + (m.sy - 1) * r).toFixed(3) + ')';
    });
  }
  function calTick() {
    calCur += (calTgt - calCur) * .12;
    if (Math.abs(calTgt - calCur) < .002) calCur = calTgt;
    calDraw(calCur);
    if (calCur !== calTgt) requestAnimationFrame(calTick); else calRun = false;
  }
  function updateCal() {
    if (!calStage) return;
    var r = calStage.getBoundingClientRect(), vh = window.innerHeight,
      from = vh * .85, to = Math.max(72, Math.min(vh - r.height - 24, vh * .35));
    calTgt = reduce ? 1 : Math.min(Math.max((from - r.top) / (from - to), 0), 1);
    if (calTgt !== calCur && !calRun) { calRun = true; requestAnimationFrame(calTick); }
  }
  function calReset() { calMeasure(); calDraw(calCur); }
  calReset();
  window.addEventListener('resize', calReset);
  window.addEventListener('load', calReset);

  // priority: tap item -> naik ke atas, bar nyesuain urutan
  var prio = $('prio'), widths = [1, .78, .55, .32];
  function rankPrio(first) {
    var items = [].slice.call(prio.children),
      tops = items.map(function(li) { return li.getBoundingClientRect().top; }),
      hadFocus = first && first.contains(document.activeElement);
    if (first) prio.insertBefore(first, prio.firstChild);
    if (hadFocus) first.querySelector('button').focus();
    [].slice.call(prio.children).forEach(function(li, i) {
      var bar = li.querySelector('i');
      bar.style.setProperty('--w', widths[i]);
      bar.style.setProperty('--o', 1 - i * .2);
      if (first && !reduce) li.animate([{ transform: 'translateY(' + (tops[items.indexOf(li)] - li.getBoundingClientRect().top) + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    });
  }
  if (prio) {
    rankPrio();
    prio.addEventListener('click', function(e) {
      var li = e.target.closest('li');
      if (li && li !== prio.firstChild) rankPrio(li);
    });
  }

  // video 10 detik: main sekali pas kelihatan, mulai muted, ketuk cover buat ulang
  function tryPlay(v) {
    if (!v._vis || !v.paused || v.ended) return;
    if (!v.src) v.src = v.dataset.src;
    v.play().catch(function(err) {
      // autoplay diblok (mis. Low Power Mode di iPhone): cover tetap, kasih tanda buat diketuk
      if (err.name === 'NotAllowedError') v.parentNode.classList.add('tap');
    });
  }
  var vio = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      var v = e.target;
      v._vis = e.isIntersecting;
      if (e.isIntersecting) tryPlay(v); else v.pause();
    });
  }, { threshold: .5 });
  all('.vslot video').forEach(function(v) {
    var fig = v.parentNode, snd = fig.querySelector('.snd');
    v.addEventListener('loadeddata', function() { fig.classList.add('ready'); });
    v.addEventListener('playing', function() { fig.classList.add('playing'); fig.classList.remove('tap'); });
    v.addEventListener('ended', function() { fig.classList.remove('playing'); fig.classList.add('tap'); });
    snd.addEventListener('click', function() {
      v.muted = !v.muted;
      snd.setAttribute('aria-pressed', String(!v.muted));
      if (!v.muted) v.play().catch(function() {});
    });
    fig.querySelector('.cover').addEventListener('click', function() {
      if (!v.src) v.src = v.dataset.src;
      if (v.ended) v.currentTime = 0;
      v.play().catch(function() {});
    });
    vio.observe(v);
  });

  // foto hero gantian: kursor masuk = foto berikutnya, di HP tiap di-tap
  var portrait = $('portrait'), pics = all('.pics img', portrait), picN = 0,
    hoverMQ = window.matchMedia('(hover: hover)');
  function nextPic() {
    pics[picN].classList.remove('on');
    picN = (picN + 1) % pics.length;
    pics[picN].classList.add('on');
  }
  portrait.addEventListener('pointerenter', function(e) { if (e.pointerType === 'mouse') nextPic(); });
  portrait.addEventListener('click', function() { if (!hoverMQ.matches) nextPic(); });

  // scroll-driven: nav, progress, kalender, layar HP link-in-bio, cookie, section aktif
  var nav = $('nav'), prog = $('progress'), here = $('here'),
    lbPhone = $('lbPhone'), lbImg = $('lbImg'), closing = $('closing'),
    chips = all('#chips circle').sort(function(a, b) { return a.dataset.o - b.dataset.o; }),
    links = all('.nav ul a'),
    secs = [['about', '', ''], ['proses', '01', 'Thinking Proses'], ['rhythm', '02', 'Rhythm'], ['work', '03', 'Work'], ['experience', '04', 'Experience'], ['skills', '05', 'Skills'], ['kontak', '06', 'Hit me up']].map(function(s) {
      return { el: $(s[0]), id: s[0], n: s[1], label: s[2] };
    }),
    curSec = null, hereKey = '', ticking = false;

  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight, H = document.documentElement.scrollHeight - vh;
    nav.classList.toggle('scrolled', y > 8);
    prog.style.transform = 'scaleX(' + (H > 0 ? y / H : 0) + ')';
    if (!reduce) {
      var r = portrait.getBoundingClientRect(), k = Math.min(Math.max(1 - r.bottom / (vh + r.height), 0), 1),
        pt = 'scale(' + (1.08 - k * .08) + ') translateY(' + (k * 18) + 'px)';
      pics.forEach(function(p) { p.style.transform = pt; });
    }
    updateCal();
    if (!reduce && lbPhone) {
      var lr = lbPhone.getBoundingClientRect(),
        lp = Math.min(Math.max((vh * .75 - lr.top) / (vh * .75 + lr.height * .25), 0), 1);
      lbImg.style.transform = 'translateY(' + (-lp * Math.max(lbImg.offsetHeight - lbImg.parentNode.clientHeight, 0)) + 'px)';
    }
    var cr = closing.getBoundingClientRect(),
      cp = reduce ? 1 : Math.min(Math.max((vh * .85 - cr.top) / (vh * .3 + cr.height / 2), 0), 1),
      shown = 1 + cp * (chips.length - 1);
    chips.forEach(function(c, i) {
      var t = Math.min(Math.max(shown - i, 0), 1);
      c.setAttribute('r', (c.dataset.r * (1 - Math.pow(1 - t, 3))).toFixed(1));
    });
    var cur = secs[0];
    secs.forEach(function(s) { if (s.el && s.el.getBoundingClientRect().top < vh * .4) cur = s; });
    if (cur !== curSec) {
      curSec = cur;
      links.forEach(function(a) {
        var on = a.getAttribute('href') === '#' + cur.id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    var key = y > 40 && cur.label ? cur.id : '';
    if (key !== hereKey) setHere(key ? cur : null);
    ticking = false;
  }
  function setHere(s) {
    hereKey = s ? s.id : '';
    all('span', here).forEach(function(c) {
      if (c.classList.contains('out')) return;
      c.classList.add('out');
      setTimeout(function() { c.remove(); }, reduce ? 0 : 300);
    });
    if (s) {
      var el = document.createElement('span'), b = document.createElement('b');
      b.textContent = s.n;
      el.appendChild(b);
      el.appendChild(document.createTextNode(s.label));
      here.appendChild(el);
    }
  }
  window.addEventListener('scroll', function() {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);

  // timeline Work: default cuma yang Featured, sisanya dibuka lewat tombol
  var tl = $('tl'), tlMore = $('tlMore'), rows = all('.row', tl),
    tlExtra = rows.filter(function(t) { return !t.classList.contains('hl'); }),
    tlEase = 'cubic-bezier(.32, .72, 0, 1)', tlAnims = [];
  tlMore.addEventListener('click', function() {
    var open = !tl.classList.contains('open');
    tlMore.setAttribute('aria-expanded', open);
    tlMore.firstChild.textContent = open ? 'Tutup' : 'Lihat semua (' + rows.length + ')';
    tlAnims.forEach(function(a) { a.cancel(); });
    tlAnims = [];
    if (reduce || !tl.animate) { tl.classList.toggle('open', open); onScroll(); return; }
    tl.classList.add('open');
    var dur = open ? 650 : 500, btnTop = tlMore.getBoundingClientRect().top;
    tlExtra.forEach(function(t, i) {
      t.classList.remove('tlx');
      var cs = getComputedStyle(t),
        full = [{ height: t.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1 }],
        none = [{ height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 }];
      t.classList.add('tlx');
      tlAnims.push(t.animate(open ? none.concat(full) : full.concat(none), { duration: dur, easing: tlEase, fill: 'forwards' }));
      if (open) tlAnims.push(t.animate([{ transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 520, delay: 100 + i * 40, easing: tlEase, fill: 'backwards' }));
    });
    // pas nutup, tombolnya ditahan di posisi jari biar halaman nggak loncat
    (function keep() {
      if (!tlAnims.length) return;
      if (!open) window.scrollBy({ top: tlMore.getBoundingClientRect().top - btnTop, behavior: 'instant' });
      requestAnimationFrame(keep);
    })();
    tlAnims[0].finished.then(function() {
      if (!open) tl.classList.remove('open');
      tlAnims.forEach(function(a) { a.cancel(); });
      tlAnims = [];
      tlExtra.forEach(function(t) { t.classList.remove('tlx'); });
      onScroll();
    }, function() {});
  });

  // kursor ala iPad (cuma mouse/trackpad, gak di HP). Warnanya ngikutin latar di bawahnya.
  // - tombol/ikon/chip (LIFT): nempel kayak magnet, membesar, kursornya nyatu
  // - kartu, foto, angka & judul gede (FLOAT): miring 3D ngikutin kursor
  // - link lain: sorotan di belakangnya; teks: kursornya jadi garis ketik
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    var LIFT = '.tool .ico, .talkgo, .cgrid a, .nav .cta, .btn, .calfull, .snd, .tags span, .stack span, #prio li, .cal .ev, .week span, .kick, .tlmore, .lmeta .st, .logo',
      FLOAT = '.pcard, .lcard, .kcard, .calcard, .priocard, .portrait, .imgal figure, .lbphone, .cookie, .pbig .n, h1, h2, .core, .talk',
      TEXT = 'p, h1, h2, h3, h4, li, blockquote, dt, dd, figcaption',
      curEl = document.createElement('div'),
      px = -99, py = -99, cx = -99, cy = -99, cSize = '',
      lock = null, mode = '', card = null, down = false, fx = [], curRun = false, bgOf = new WeakMap();
    curEl.className = 'cur';
    curEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(curEl);
    document.documentElement.classList.add('pc');
    var clamp1 = function(v) { return Math.max(-1, Math.min(1, v)); };
    var bgDark = function(n) {
      if (bgOf.has(n)) return bgOf.get(n);
      var v = null;
      if (n.tagName === 'IMG' || n.tagName === 'VIDEO') v = true;
      else {
        var c = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
        if (c && (c[3] === undefined || +c[3] > .5)) v = (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255 < .55;
      }
      bgOf.set(n, v);
      return v;
    };
    var darkAt = function(x, y) {
      var st = document.elementsFromPoint(x, y);
      for (var i = 0; i < st.length; i++) {
        if (st[i] === curEl) continue;
        var v = bgDark(st[i]);
        if (v !== null) return v;
      }
      return true;
    };
    var hasBg = function(el) {
      var cs = getComputedStyle(el), c = cs.backgroundColor.match(/[\d.]+/g);
      return cs.backgroundImage !== 'none' || !!(c && (c[3] === undefined || +c[3] > .1));
    };
    var fxOf = function(el, kind) {
      for (var i = 0; i < fx.length; i++) if (fx[i].el === el) return fx[i];
      var cs = getComputedStyle(el),
        f = { el: el, kind: kind, x: 0, y: 0, s: 1, l: 0, rx: 0, ry: 0, tx: 0, ty: 0, ts: 1, tl: 0, trx: 0, try_: 0,
          base: kind === 'float' && cs.transform !== 'none' ? ' ' + cs.transform : '', shadow: hasBg(el), tr: el.style.transition };
      el.style.transition = cs.transition + ', translate 0s, scale 0s' + (kind === 'float' ? ', transform 0s' : '');
      if (f.shadow) el.classList.add('lifted');
      fx.push(f);
      return f;
    };
    var aim = function(el, kind, slop) {
      var f = fxOf(el, kind), rc = el.getBoundingClientRect(),
        ew = el.offsetWidth || rc.width, eh = el.offsetHeight || rc.height,
        mx = rc.left + rc.width / 2 - f.x, my = rc.top + rc.height / 2 - f.y;
      return { f: f, ew: ew, eh: eh, mx: mx, my: my, nx: clamp1((px - mx) / (ew / 2 + slop)), ny: clamp1((py - my) / (eh / 2 + slop)), big: Math.max(ew, eh) };
    };
    var reset = function(el) {
      fx.forEach(function(o) { if (o.el === el) { o.tx = o.ty = o.tl = o.trx = o.try_ = 0; o.ts = 1; } });
    };
    var inside = function(el, pad) {
      var b = el.getBoundingClientRect();
      return px > b.left - pad && px < b.right + pad && py > b.top - pad && py < b.bottom + pad;
    };
    var frame = function() {
      var shown = curEl.classList.contains('show'),
        el = shown ? document.elementFromPoint(px, py) : null, next = null, nmode = '', ncard = null;
      if (lock && shown && inside(lock, 16)) { next = lock; nmode = mode; }
      else if (el) {
        next = el.closest(LIFT); nmode = 'lift';
        if (!next) { next = el.closest('a, button, summary'); nmode = 'hl'; }
      }
      if (el) {
        ncard = el.closest(FLOAT);
        if (ncard && ncard.matches('.rv:not(.in)')) ncard = null;
      }
      if (next !== lock) { if (lock) reset(lock); lock = next; mode = next ? nmode : ''; }
      if (ncard !== card) { if (card) reset(card); card = ncard; }
      if (card && card !== lock) {
        var q = aim(card, 'float', 0), deg = Math.min(5, 1100 / q.big), kk = Math.min(6, q.big * .02);
        q.f.trx = -q.ny * deg; q.f.try_ = q.nx * deg; q.f.tx = q.nx * kk; q.f.ty = q.ny * kk;
        q.f.ts = 1 + Math.min(.02, 10 / q.big); q.f.tl = 1;
      }
      var tx = px, ty = py, w = 18, h = 18, r = 9, cls = '';
      if (lock) {
        var g = aim(lock, 'lift', 16), k = Math.min(10, g.big * .12);
        g.f.tx = g.nx * k; g.f.ty = g.ny * k;
        tx = g.mx + g.f.tx; ty = g.my + g.f.ty;
        if (mode === 'lift') {
          g.f.ts = (1 + Math.min(.12, 10 / g.big)) * (down ? .96 : 1); g.f.tl = 1;
          w = g.ew; h = g.eh; r = 14; cls = 'lift';
        } else {
          w = g.ew + 10; h = g.eh + 6; r = Math.min(h / 2, 18); cls = 'hl';
        }
      } else if (el && el.closest(TEXT)) {
        w = 3; h = Math.min(Math.round(parseFloat(getComputedStyle(el).fontSize) * 1.1), 130); r = 2; cls = 'txt';
      }
      var ease = lock ? .28 : .4;
      cx += (tx - cx) * ease; cy += (ty - cy) * ease;
      curEl.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      var size = w + ',' + h + ',' + r + ',' + cls;
      if (size !== cSize) {
        cSize = size;
        curEl.style.setProperty('--w', w + 'px');
        curEl.style.setProperty('--h', h + 'px');
        curEl.style.setProperty('--r', r + 'px');
        curEl.classList.toggle('lift', cls === 'lift');
        curEl.classList.toggle('hl', cls === 'hl');
        curEl.classList.toggle('txt', cls === 'txt');
      }
      if (shown) curEl.classList.toggle('dk', darkAt(px, py));
      var busy = Math.abs(tx - cx) + Math.abs(ty - cy) > .3;
      fx = fx.filter(function(f) {
        f.x += (f.tx - f.x) * .22; f.y += (f.ty - f.y) * .22; f.s += (f.ts - f.s) * .2;
        f.l += (f.tl - f.l) * .2; f.rx += (f.trx - f.rx) * .18; f.ry += (f.try_ - f.ry) * .18;
        var d = Math.abs(f.tx - f.x) + Math.abs(f.ty - f.y) + Math.abs(f.ts - f.s) * 50 + Math.abs(f.tl - f.l) + Math.abs(f.trx - f.rx) + Math.abs(f.try_ - f.ry);
        if (d > .02) busy = true;
        if (f.el !== lock && f.el !== card && d < .02) {
          f.el.style.translate = f.el.style.scale = '';
          if (f.kind === 'float') f.el.style.transform = '';
          f.el.style.transition = f.tr;
          f.el.style.removeProperty('--lift');
          f.el.classList.remove('lifted');
          return false;
        }
        f.el.style.translate = f.x.toFixed(2) + 'px ' + f.y.toFixed(2) + 'px';
        f.el.style.scale = f.s.toFixed(4);
        if (f.kind === 'float') f.el.style.transform = 'perspective(1000px) rotateX(' + f.rx.toFixed(2) + 'deg) rotateY(' + f.ry.toFixed(2) + 'deg)' + f.base;
        if (f.shadow) f.el.style.setProperty('--lift', f.l.toFixed(3));
        return true;
      });
      if (busy) requestAnimationFrame(frame); else curRun = false;
    };
    var kick = function() { if (!curRun) { curRun = true; requestAnimationFrame(frame); } };
    document.addEventListener('pointermove', function(e) {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      if (!curEl.classList.contains('show')) { cx = px; cy = py; curEl.classList.add('show'); }
      kick();
    });
    document.addEventListener('pointerdown', function() { down = true; curEl.classList.add('down'); kick(); });
    document.addEventListener('pointerup', function() { down = false; curEl.classList.remove('down'); kick(); });
    window.addEventListener('scroll', kick, { passive: true });
    document.documentElement.addEventListener('pointerleave', function() { curEl.classList.remove('show'); kick(); });
  }

  onScroll();
})();
