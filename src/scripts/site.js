(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const CDN = 'https://6b6981a89d.clvaw-cdnwnd.com/0bd91a90ba950cb8a706d0f82c733c02/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deltagarnas målningar som fyller ringarna (inifrån och ut)
  const PAINT = [
    CDN + '200000333-967c2967c4/IMG_7782.jpeg?ph=6b6981a89d',
    CDN + '200000331-1f0ed1f0ef/IMG_1284.jpeg?ph=6b6981a89d',
    CDN + '200000329-ccf37ccf3b/IMG_1288.jpeg?ph=6b6981a89d'
  ];

  // Loggans tre ringar, inifrån och ut: [ytterradie, innerradie]
  const RINGS = [[150, 84], [296, 196], [470, 344]];

  /* Handritad cirkel: radien vaggar lite, som i originalloggan */
  function blob(r, seed, amp) {
    const ph = n => (Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453 % 1) * Math.PI * 2;
    const p1 = ph(1), p2 = ph(2), p3 = ph(3);
    const N = 160;
    let d = '';
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2;
      const rr = r * (1 + amp * (0.55 * Math.sin(t + p1) + 0.3 * Math.sin(2 * t + p2) + 0.15 * Math.sin(3 * t + p3)));
      d += (i ? 'L' : 'M') + (500 + rr * Math.cos(t)).toFixed(1) + ' ' + (500 + rr * Math.sin(t)).toFixed(1);
    }
    return d + 'Z';
  }
  const ringPath = (i) => blob(RINGS[i][0], i * 2 + 1, 0.028) + blob(RINGS[i][1], i * 2 + 2, 0.04);

  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  let uid = 0;
  const pupils = [];

  function buildLogo(svg) {
    const kind = svg.dataset.logo;
    const painted = kind === 'hero' || kind === 'pass';
    const id = 'lg' + (uid++);
    const defs = el('defs', {}, svg);

    RINGS.forEach((r, i) => {
      const d = ringPath(i);
      const ring = el('g', { class: 'ring' }, svg);
      const spin = el('g', { class: 'spin' }, ring);
      if (painted) {
        const cp = el('clipPath', { id: `${id}c${i}` }, defs);
        el('path', { d, 'clip-rule': 'evenodd' }, cp);
        const inner = el('g', { 'clip-path': `url(#${id}c${i})` }, spin);
        const s = r[0] * 2.16;
        el('image', { href: PAINT[i], x: 500 - s / 2, y: 500 - s / 2, width: s, height: s, preserveAspectRatio: 'xMidYMid slice' }, inner);
        el('path', { d, class: 'lime', 'fill-rule': 'evenodd' }, inner);
      } else {
        el('path', { d, class: 'lime', 'fill-rule': 'evenodd' }, spin);
      }
    });

    const pupil = el('g', { class: 'pupil' }, svg);
    el('path', { d: blob(40, 9, 0.05), class: 'dot' }, pupil);
    el('circle', { cx: 512, cy: 488, r: 9, class: 'glint' }, pupil);
    pupils.push({ svg, node: pupil, x: 0, y: 0 });
  }

  document.querySelectorAll('svg[data-logo]').forEach(buildLogo);

  /* Öppningen: loggan visas först i sin egen lime, sedan målas ringarna fram */
  const hero = document.getElementById('heroLogo');
  if (hero) setTimeout(() => hero.classList.add('is-painted'), reduce ? 0 : 1100);


  /* Kalejdoskopet: målningarna speglas i tolv tårtbitar och vrids långsamt */
  const kal = document.getElementById('kal');
  if (kal) {
    const ctx = kal.getContext('2d');
    const srcs = [PAINT[2], PAINT[1], PAINT[0], CDN + '200000250-4882c4882e/Sk%C3%A4rmavbild%202021-09-06%20kl.%2019.41.05.png?ph=6b6981a89d'];
    const imgs = srcs.map(s => { const i = new Image(); i.src = s; return i; });
    const N = 12, A = Math.PI * 2 / N;
    let W = 0, H = 0, R = 0, cur = 0, nxt = 0, mix = 0, t = 0, last = 0, on = true, mx = 0, my = 0, sx = 0, sy = 0;
    const size = () => {
      const d = Math.min(1.5, devicePixelRatio || 1);
      W = kal.clientWidth; H = kal.clientHeight;
      kal.width = W * d; kal.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      R = Math.hypot(W, H) / 2 + 4;
    };
    const layer = (img, alpha) => {
      if (!img.complete || !img.naturalWidth) return;
      const s = R * 1.35, k = Math.max(s / img.naturalWidth, s / img.naturalHeight);
      const w = img.naturalWidth * k, h = img.naturalHeight * k;
      const ox = Math.cos(t * 0.11) * R * 0.28 + sx * R * 0.3;
      const oy = Math.sin(t * 0.083) * R * 0.28 + sy * R * 0.3;
      ctx.globalAlpha = alpha;
      for (let i = 0; i < N; i++) {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(i * A + t * 0.035);
        if (i % 2) ctx.scale(1, -1);
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.arc(0, 0, R, -A / 2 - 0.004, A / 2 + 0.004);
        ctx.closePath(); ctx.clip();
        ctx.rotate(t * 0.06);
        ctx.drawImage(img, -w / 2 + ox + R * 0.3, -h / 2 + oy, w, h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };
    const draw = () => { layer(imgs[cur], 1); if (mix > 0) layer(imgs[nxt], mix); };
    const swap = () => { if (mix === 0) { nxt = (cur + 1) % imgs.length; mix = 0.001; } };
    size(); addEventListener('resize', () => { size(); draw(); });
    imgs.forEach(i => i.addEventListener('load', draw));
    new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(kal);
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    kal.parentElement.addEventListener('click', e => { if (!e.target.closest('a')) swap(); });
    if (!reduce) {
      let since = 0;
      (function loop(now) {
        const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
        if (on && !document.hidden) {
          t += dt; since += dt;
          sx += (mx - sx) * 0.04; sy += (my - sy) * 0.04;
          if (since > 9) { swap(); since = 0; }
          if (mix > 0) { mix += dt / 1.8; if (mix >= 1) { cur = nxt; mix = 0; } }
          draw();
        }
        requestAnimationFrame(loop);
      })(0);
    }
  }

  /* Punkten följer pekaren. Utan pekare vandrar den långsamt av sig själv. */
  let px = null, py = null, lastMove = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    px = e.clientX; py = e.clientY; lastMove = performance.now();
  }, { passive: true });

  function tick(now) {
    const idle = px === null || now - lastMove > 4000;
    for (const p of pupils) {
      const b = p.svg.getBoundingClientRect();
      if (b.bottom < -50 || b.top > innerHeight + 50 || !b.width) continue;
      let tx, ty;
      if (idle) {
        tx = Math.cos(now / 2300) * 20;
        ty = Math.sin(now / 1700) * 14;
      } else {
        const dx = px - (b.left + b.width / 2), dy = py - (b.top + b.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / (b.width * 0.9)) * 30;
        tx = (dx / dist) * reach; ty = (dy / dist) * reach;
      }
      p.x += (tx - p.x) * 0.09; p.y += (ty - p.y) * 0.09;
      p.node.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
    }
    requestAnimationFrame(tick);
  }
  if (!reduce) requestAnimationFrame(tick);

  /* Ett klick på en tom yta ger ringar på vattnet */
  if (!reduce) addEventListener('pointerdown', e => {
    if (e.target.closest('a,button,input,select,textarea,summary,label,.nav-links')) return;
    const r = document.createElement('span');
    r.className = 'ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  });

  /* Passet: en ring per fas */
  const passLogo = document.getElementById('passLogo');
  if (passLogo) {
    const rings = passLogo.querySelectorAll('.ring');
    const setStep = n => rings.forEach((r, i) => {
      r.classList.toggle('is-on', i < n);
      r.classList.toggle('is-now', i === n - 1);
    });
    setStep(0);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) setStep(+e.target.dataset.step);
    }), { rootMargin: matchMedia('(max-width:760px)').matches ? '-72% 0px -28% 0px' : '-50% 0px -50% 0px' });
    document.querySelectorAll('.pass-step').forEach(s => io.observe(s));
  }

  /* Inträde */
  const rv = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); rv.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(n => rv.observe(n));

  /* Meny */
  const nav = document.getElementById('nav');
  const links = document.getElementById('navLinks');
  const menuBtn = document.getElementById('menuBtn');
  const closeMenu = () => { links.classList.remove('is-open'); nav.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Meny'; };
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    nav.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Stäng' : 'Meny';
  });
  links.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 20), { passive: true });

  /* Loggtexten är vit över öppningsbilden och blir mörk när den hamnar över ljus botten */
  const heroEl = document.querySelector('.hero .hero-text') || document.querySelector('.hero');
  const checkHero = () => {
    const limit = heroEl ? heroEl.getBoundingClientRect().top + scrollY - nav.offsetHeight - 24 : 20;
    nav.classList.toggle('is-past-hero', scrollY > limit);
  };
  checkHero();
  addEventListener('scroll', checkHero, { passive: true });
  addEventListener('resize', checkHero);

  /* Markera sidan man är på */
  const here = location.pathname.replace(/\/$/, '') || '/';
  [...links.querySelectorAll('a')].forEach(a => {
    const u = new URL(a.href, location.href);
    a.classList.toggle('is-here', !u.hash && (u.pathname.replace(/\/$/, '') || '/') === here);
  });

  /* Företag / privat */
  const tabs = [...document.querySelectorAll('.seg [role="tab"]')];
  const pick = t => tabs.forEach(b => {
    const on = b === t;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      pick(n); n.focus();
    });
  });

  if (new URLSearchParams(location.search).get('for') === 'privat' && tabs[1]) pick(tabs[1]);

  /* Röster */
  const stage = document.getElementById('rosterStage');
  const rnav = document.getElementById('rosterNav');
  if (stage) {
    const qs = [...stage.children];
    let cur = 0, timer;
    const dots = qs.map((q, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Röst ${i + 1} av ${qs.length}`);
      b.addEventListener('click', () => { show(i); restart(); });
      rnav.appendChild(b);
      return b;
    });
    function show(i) {
      cur = i;
      qs.forEach((q, j) => { q.classList.toggle('is-on', j === i); q.setAttribute('aria-hidden', j !== i); });
      dots.forEach((d, j) => d.setAttribute('aria-current', j === i));
    }
    function restart() {
      clearInterval(timer);
      if (!reduce) timer = setInterval(() => show((cur + 1) % qs.length), 7000);
    }
    show(0); restart();
    const sec = stage.closest('section');
    sec.addEventListener('pointerenter', () => clearInterval(timer));
    sec.addEventListener('pointerleave', restart);
    sec.addEventListener('focusin', () => clearInterval(timer));
  }

  /* Bildbandet glider av sig självt och följer scrollen */
  const track = document.getElementById('bandTrack');
  if (track && !reduce) {
    track.innerHTML += track.innerHTML;
    [...track.children].slice(track.children.length / 2).forEach(i => i.setAttribute('aria-hidden', 'true'));
    let x = 0, last = performance.now(), lastY = scrollY, seen = false;
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(track);
    (function move(now) {
      const dt = Math.min(50, now - last); last = now;
      if (seen) {
        const half = track.scrollWidth / 2;
        x -= dt * 0.035 + (scrollY - lastY) * 0.35;
        if (half) x = ((x % half) - half) % half;
        track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      }
      lastY = scrollY;
      requestAnimationFrame(move);
    })(last);
  }

  /* Ärendet följer med från knappen till formuläret på kontaktsidan */
  const arende = document.getElementById('arende');
  const wanted = new URLSearchParams(location.search).get('arende');
  if (arende && wanted) {
    const o = [...arende.options].find(o => o.text === wanted);
    if (o) arende.value = o.value;
  }
})();

/* ── Version 5 ── */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Rubriker delas i ord som tonar fram ett i taget */
  const split = node => {
    let i = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span');
          s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part;
          frag.appendChild(s);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(node);
  };
  document.querySelectorAll('.hero h1, h2.rv, .pull blockquote p').forEach(split);
  const heroSec = document.querySelector('.hero');
  if (heroSec) setTimeout(() => heroSec.classList.add('is-in'), 120);

  /* Skärpepunkten: bilden är suddig utom där blicken är */
  const sharp = document.getElementById('heroSharp');
  const frame = document.querySelector('.hero-frame');
  if (sharp && frame && !reduce) {
    let tx = null, ty = null, x = 0, y = 0, lastMove = -1e9, seen = true, init = false;
    frame.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY; lastMove = performance.now();
    }, { passive: true });
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(frame);
    (function loop(now) {
      if (seen) {
        const f = frame.getBoundingClientRect();
        let gx, gy;
        if (tx === null || now - lastMove > 3500) {
          gx = f.left + f.width * (0.6 + 0.22 * Math.cos(now / 4100));
          gy = f.top + f.height * (0.42 + 0.2 * Math.sin(now / 3300));
        } else { gx = tx; gy = ty; }
        if (!init) { x = gx; y = gy; init = true; }
        x += (gx - x) * 0.06; y += (gy - y) * 0.06;
        const r = sharp.getBoundingClientRect();
        sharp.style.setProperty('--fx', ((x - r.left) / r.width * 100).toFixed(2) + '%');
        sharp.style.setProperty('--fy', ((y - r.top) / r.height * 100).toFixed(2) + '%');
      }
      requestAnimationFrame(loop);
    })(0);
  }

  /* Menyn: länkarna kommer en i taget och visar en bild var */
  const pic = document.getElementById('menuPic');
  document.querySelectorAll('#navLinks a').forEach((a, i) => {
    a.style.setProperty('--i', i);
    if (a.dataset.img) new Image().src = a.dataset.img;
    const on = () => { if (pic && a.dataset.img) { pic.style.backgroundImage = `url("${a.dataset.img}")`; pic.classList.add('is-on'); } };
    const off = () => pic && pic.classList.remove('is-on');
    a.addEventListener('pointerenter', on); a.addEventListener('focus', on);
    a.addEventListener('pointerleave', off); a.addEventListener('blur', off);
  });
})();


/* ── Version 10: bilder som rör sig med scrollen, bild som växer, lägesmarkering ── */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.querySelector('.stage');
  const imgs = [...document.querySelectorAll('.scatter img')];
  const grow = document.querySelector('.grow');
  const ids = ['metoden', 'passet', 'tjanster', 'utbildning', 'forskning', 'om', 'kontakt'];
  const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
  const prog = document.createElement('nav');
  prog.className = 'prog is-off'; prog.setAttribute('aria-hidden', 'true');
  secs.forEach(sec => { const a = document.createElement('a'); a.href = '#' + sec.id; a.tabIndex = -1; prog.appendChild(a); });
  if (secs.length >= 3) document.body.appendChild(prog);
  const upd = () => {
    const vh = innerHeight;
    if (stage && !reduce) {
      const r = stage.getBoundingClientRect();
      const c = r.top + r.height / 2 - vh / 2;
      const k = innerWidth < 760 ? .4 : 1;
      imgs.forEach(i => i.style.setProperty('--sy', (c * k * parseFloat(i.dataset.speed)).toFixed(1)));
    }
    if (grow) {
      const r = grow.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
      const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      grow.style.setProperty('--p', Math.min(1, e * 1.25).toFixed(3));
      grow.classList.toggle('is-full', p > .62);
    }
    let cur = -1;
    secs.forEach((sec, i) => { if (sec.getBoundingClientRect().top < vh * .5) cur = i; });
    prog.classList.toggle('is-off', cur < 0);
    [...prog.children].forEach((a, i) => a.classList.toggle('is-here', i === cur));
  };
  addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
})();

/* ── Steglistan markerar det steg vars bild syns ── */
(() => {
  const list = document.getElementById('stegList');
  if (!list) return;
  const items = [...list.children];
  const figs = [...document.querySelectorAll('.steg-bilder figure')];
  const set = n => items.forEach((li, i) => li.classList.toggle('is-now', i === n));
  set(0);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(figs.indexOf(e.target)); }), { rootMargin: '-45% 0px -45% 0px' });
  figs.forEach(f => io.observe(f));
})();

/* ── Menyplattan följer pekaren, loggan vrids med scrollen ── */
(() => {
  const links = document.getElementById('navLinks');
  const logo = document.querySelector('.logo--nav');
  if (logo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('scroll', () => logo.style.setProperty('--rot', (scrollY * 0.25).toFixed(1)), { passive: true });
  }
  if (!links) return;
  [...links.querySelectorAll('a')].forEach((a, i) => a.style.setProperty('--i', i));
  const pill = document.createElement('span');
  pill.className = 'nav-pill';
  links.prepend(pill);
  const here = () => links.querySelector('a.is-here');
  const to = a => {
    if (!a) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('pointerenter', () => to(a));
    a.addEventListener('focus', () => to(a));
  });
  links.addEventListener('pointerleave', () => to(here()));
  links.addEventListener('focusout', () => to(here()));
  setTimeout(() => to(here()), 60);
  addEventListener('resize', () => to(here()));
  if (document.fonts) document.fonts.ready.then(() => to(here()));
})();

/* ── Öppningen: ett mjukt sken följer pekaren över bilden ── */
(() => {
  const hero = document.querySelector('.hero--full');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
})();
