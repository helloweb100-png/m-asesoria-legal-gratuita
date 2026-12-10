/* =====================================================================
   Asesoría Legal Gratuita · «La Balanza Dorada»
   JavaScript vanilla, sin librerías ni CDN.
   Principio: el contenido es visible por defecto. Los estados ocultos solo
   existen bajo html.jsok (clase que se pone aquí) y todo tiene respaldo.
   ===================================================================== */

/* Único lugar donde vive el número de WhatsApp (código de país + 10 dígitos).
   Si queda vacío, el botón flotante, los CTA de WhatsApp y el envío del
   formulario se ocultan solos. */
const WHATSAPP_NUMERO = "526642030406";

(function () {
  'use strict';

  const D = document, H = D.documentElement;
  H.classList.add('jsok');

  const $ = (s, c = D) => c.querySelector(s);
  const $$ = (s, c = D) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(pointer: fine)').matches;
  const esDesk = matchMedia('(min-width: 1024px)');
  const raf = requestAnimationFrame;

  /* ---------------------------------------------------------------
     1. Cargador: contador 000→100 y liberación del scroll (≤ 2.5 s)
     --------------------------------------------------------------- */
  (function cargador() {
    const loader = $('#loader'), num = $('#loaderNum');
    H.classList.add('bloqueado');
    const t0 = performance.now(), dur = reducido ? 500 : 1500;
    (function cuenta(now) {
      const p = clamp((now - t0) / dur);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (p < 1) raf(cuenta);
    })(t0);
    setTimeout(() => {
      if (loader) loader.style.display = 'none';
      H.classList.remove('bloqueado');
      H.classList.add('listo');
    }, reducido ? 800 : 2450);
  })();

  /* ---------------------------------------------------------------
     2. WhatsApp: enlaces, número visible, etiqueta flotante
     --------------------------------------------------------------- */
  const waOK = /^\d{10,15}$/.test(WHATSAPP_NUMERO);
  const waURL = msg => 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(msg);

  $$('[data-wa]').forEach(a => {
    if (!waOK) { a.style.display = 'none'; return; }
    a.href = waURL(a.getAttribute('data-wa-msg') || 'Hola, quiero mi consulta legal gratuita.');
    a.target = '_blank';
    a.rel = 'noopener';
  });
  if (!waOK) {
    $$('[data-wa-bloque]').forEach(el => { el.style.display = 'none'; });
    const env = $('#enviar'); if (env) env.style.display = 'none';
    const fp = $('.form__pie'); if (fp) fp.textContent = 'Por el momento el envío por WhatsApp no está disponible.';
  } else {
    const d = WHATSAPP_NUMERO.slice(-10);
    $$('[data-wa-num]').forEach(el => { el.textContent = d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6); });
    const tip = $('#waTip');
    if (tip) {
      setTimeout(() => tip.classList.add('on'), 5000);
      setTimeout(() => tip.classList.remove('on'), 10000);
    }
  }
  const anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------
     3. Menú móvil con foco atrapado
     --------------------------------------------------------------- */
  const burger = $('#burger'), menu = $('#menu'), header = $('#header');
  function menuAbrir(abrir) {
    burger.setAttribute('aria-expanded', String(abrir));
    burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('abierto', abrir);
    menu.setAttribute('aria-hidden', String(!abrir));
    H.classList.toggle('bloqueado', abrir);
    if (abrir) { const a = $('a', menu); if (a) setTimeout(() => a.focus(), 60); } else burger.focus({ preventScroll: true });
  }
  if (burger && menu) {
    burger.addEventListener('click', () => menuAbrir(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => menuAbrir(false)));
    D.addEventListener('keydown', e => {
      if (!menu.classList.contains('abierto')) return;
      if (e.key === 'Escape') { menuAbrir(false); return; }
      if (e.key === 'Tab') {
        const f = [burger, ...$$('a', menu)];
        const i = f.indexOf(D.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    esDesk.addEventListener && esDesk.addEventListener('change', () => { if (esDesk.matches && menu.classList.contains('abierto')) menuAbrir(false); });
  }

  /* ---------------------------------------------------------------
     4. Revelado al hacer scroll (IntersectionObserver + geometría)
     --------------------------------------------------------------- */
  const revEls = $$('[data-reveal]');
  function revelar(el) { el.classList.add('vis'); }
  function revelarGeo() {
    const vh = innerHeight;
    revEls.forEach(el => {
      if (el.classList.contains('vis')) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh * .94) revelar(el);
    });
  }
  if (reducido || !('IntersectionObserver' in window)) {
    revEls.forEach(revelar);
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    revEls.forEach(el => io.observe(el));
    let rq = false;
    const pedir = () => { if (!rq) { rq = true; raf(() => { rq = false; revelarGeo(); }); } };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    setTimeout(revelarGeo, 2000);
    setTimeout(revelarGeo, 4000);
    setTimeout(() => revEls.forEach(el => { if (!el.classList.contains('vis')) { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 1.5) revelar(el); } }), 7000);
  }

  /* ---------------------------------------------------------------
     5. Manifiesto: palabras que se encienden
     --------------------------------------------------------------- */
  const mTxt = $('#mTxt'), palabras = [];
  (function envolver(nodo) {
    Array.from(nodo.childNodes).forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = D.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) frag.appendChild(D.createTextNode(' '));
          else { const s = D.createElement('span'); s.className = 'w'; s.textContent = tok; frag.appendChild(s); palabras.push(s); }
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) envolver(ch);
    });
  })(mTxt || D.createElement('i'));
  let mK = -1;
  function manifiesto(p) {
    const k = reducido ? palabras.length : Math.floor(clamp(p / .85) * palabras.length + (p > .02 ? 1 : 0));
    if (k === mK) return;
    palabras.forEach((w, i) => w.classList.toggle('on', i < k));
    mK = k;
  }

  /* ---------------------------------------------------------------
     6. La balanza
     --------------------------------------------------------------- */
  const bzSec = $('#balanza'), viga = $('#bzViga'), capI = $('#bzCapI'), capD = $('#bzCapD');
  const platoI = $('#bzIzq'), platoD = $('#bzDer'), piedras = $('#bzPiedras'), pesas = $('#bzPesas');
  const bzA = $('#bzA'), bzB = $('#bzB'), bzC = $('#bzC');
  const bzBli = $$('li', bzB);
  let bzProg = reducido ? 1 : 0, bzT0 = 0;
  function balanza(p, now) {
    bzProg += (p - bzProg) * (reducido ? 1 : .08);
    const q = bzProg, e = ease(clamp(q / .9));
    let deg = lerp(-11, 0, e);
    if (q > .9 && !reducido) {
      if (!bzT0) bzT0 = now;
      const t = (now - bzT0) / 1000;
      deg += 1.4 * Math.exp(-2.2 * t) * Math.cos(t * 7);
    } else if (q <= .9) bzT0 = 0;
    const th = deg * Math.PI / 180, c = 210 * Math.cos(th), s = 210 * Math.sin(th);
    const lx = 300 - c, ly = 70 - s, rx = 300 + c, ry = 70 + s;
    viga.setAttribute('x1', lx.toFixed(2)); viga.setAttribute('y1', ly.toFixed(2));
    viga.setAttribute('x2', rx.toFixed(2)); viga.setAttribute('y2', ry.toFixed(2));
    capI.setAttribute('cx', lx.toFixed(2)); capI.setAttribute('cy', ly.toFixed(2));
    capD.setAttribute('cx', rx.toFixed(2)); capD.setAttribute('cy', ry.toFixed(2));
    platoI.setAttribute('transform', 'translate(' + lx.toFixed(2) + ' ' + ly.toFixed(2) + ')');
    platoD.setAttribute('transform', 'translate(' + rx.toFixed(2) + ' ' + ry.toFixed(2) + ')');
    piedras.style.transform = 'scale(' + lerp(1, .55, e).toFixed(3) + ')';
    pesas.style.transform = 'scale(' + lerp(.55, 1, e).toFixed(3) + ')';

    const desk = esDesk.matches;
    // Estado A
    const a = desk ? (p < .5 ? 1 : .28) : (p < .42 ? 1 : clamp(1 - (p - .42) / .1));
    bzA.style.opacity = a.toFixed(3);
    // Estado B
    const c2 = clamp((p - .88) / .08);
    bzBli.forEach((li, i) => {
      const t = clamp((p - (.5 + i * .09)) / .08);
      li.style.opacity = t.toFixed(3);
      li.style.transform = 'translateY(' + ((1 - t) * 14).toFixed(1) + 'px)';
    });
    bzB.style.opacity = desk ? 1 : (1 - c2).toFixed(3);
    // Cierre
    bzC.style.opacity = c2.toFixed(3);
    bzC.style.transform = 'translateY(' + ((1 - c2) * 16).toFixed(1) + 'px)';
    bzC.style.pointerEvents = c2 > .5 ? 'auto' : 'none';
    bzA.style.visibility = a < .01 ? 'hidden' : 'visible';
  }

  /* ---------------------------------------------------------------
     7. Áreas: expedientes apilados
     --------------------------------------------------------------- */
  const areasSec = $('#areas'), exps = $$('.exp'), expIn = exps.map(e => $('.exp__in', e));
  function expedientes() {
    const vh = innerHeight;
    const tops = exps.map(e => e.getBoundingClientRect().top);
    exps.forEach((e, i) => {
      let total = 0;
      for (let j = i + 1; j < exps.length; j++) {
        const d = tops[j] - (104 + j * 18);
        total += clamp(1 - d / (vh * .55));
      }
      const el = expIn[i];
      if (total < .002) { if (el.dataset.s !== '0') { el.style.transform = ''; el.style.filter = ''; el.dataset.s = '0'; } return; }
      el.dataset.s = '1';
      el.style.transform = 'scale(' + (1 - .045 * total).toFixed(4) + ')';
      el.style.filter = 'brightness(' + Math.max(.4, 1 - .22 * total).toFixed(3) + ') blur(' + Math.min(1, total).toFixed(2) + 'px)';
    });
  }

  /* ---------------------------------------------------------------
     8. La imagen se abre
     --------------------------------------------------------------- */
  const justSec = $('#justicia'), mascara = $('#mascara'), justC = $('#justC'), pals = $$('.pal');
  pals.forEach((p, i) => p.style.setProperty('--k', i));
  let jProg = reducido ? 1 : 0, jPalOn = null, jCOn = null;
  function justicia(p) {
    jProg += (p - jProg) * (reducido ? 1 : .1);
    const q = ease(clamp(jProg / .7));
    mascara.style.setProperty('--r', lerp(9, 108, q).toFixed(2) + '%');
    mascara.style.setProperty('--s', lerp(2.3, 1, q).toFixed(3));
    const palOn = p > .55, cOn = p > .85;
    if (palOn !== jPalOn) { pals.forEach(w => w.classList.toggle('on', palOn)); jPalOn = palOn; }
    if (cOn !== jCOn) { justC.classList.toggle('on', cOn); jCOn = cOn; }
  }

  /* ---------------------------------------------------------------
     9. Proceso: hilo de oro
     --------------------------------------------------------------- */
  const procLista = $('#procLista'), hiloFill = $('#hiloFill'), nodos = $$('.nodo');
  function proceso() {
    const vh = innerHeight, r = procLista.getBoundingClientRect(), y = vh * .6;
    const p = clamp((y - (r.top + 28)) / Math.max(1, r.height - 56));
    hiloFill.parentElement.style.setProperty('--p', p.toFixed(4));
    hiloFill.style.setProperty('--p', p.toFixed(4));
    nodos.forEach(n => {
      const nr = n.getBoundingClientRect();
      n.classList.toggle('on', reducido || nr.top + nr.height / 2 < y);
    });
  }

  /* ---------------------------------------------------------------
     10. Hero: polvo de oro, parallax con puntero, salida por scroll
     --------------------------------------------------------------- */
  const hero = $('#inicio'), cv = $('#polvo'), cx = cv.getContext('2d');
  const rot = $('#rot'), escala = $('#escala'), anillos = $('#anillos'), heroTexto = $('#heroTexto');
  let W = 0, HH = 0, parts = [], punt = { x: -999, y: -999, nx: 0, ny: 0 }, mx = 0, my = 0, rx = 0, ry = 0;
  function tamanoLienzo() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; HH = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(HH * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = innerWidth < 700 ? 36 : 70;
    parts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * HH, r: .6 + Math.random() * 1.8,
      v: 8 + Math.random() * 22, ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.6, dr: 6 + Math.random() * 14
    }));
  }
  tamanoLienzo();
  function polvo(t, dt) {
    cx.clearRect(0, 0, W, HH);
    for (const p of parts) {
      if (!reducido) {
        p.y -= p.v * dt;
        p.x += Math.sin(t * .0006 * p.sp + p.ph) * p.dr * dt;
        const dx = p.x - punt.x, dy = p.y - punt.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > .1) { const f = (1 - d / 130) * 70 * dt; p.x += dx / d * f; p.y += dy / d * f; }
        if (p.y < -6) { p.y = HH + 6; p.x = Math.random() * W; }
      }
      const a = .15 + .75 * (.5 + .5 * Math.sin(t * .001 * p.sp + p.ph));
      cx.beginPath();
      cx.fillStyle = 'rgba(246,222,141,' + a.toFixed(3) + ')';
      cx.arc(p.x, p.y, p.r, 0, 6.2832);
      cx.fill();
    }
  }
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    punt.x = e.clientX - r.left; punt.y = e.clientY - r.top;
    punt.nx = (e.clientX / innerWidth - .5) * 2; punt.ny = (e.clientY / innerHeight - .5) * 2;
  });
  hero.addEventListener('pointerleave', () => { punt.x = punt.y = -999; punt.nx = punt.ny = 0; });

  /* ---------------------------------------------------------------
     11. Luz del cursor, botón magnético, tilt de tarjetas
     --------------------------------------------------------------- */
  const luz = $('#luz'); let lx = innerWidth / 2, ly = innerHeight / 2, lxT = lx, lyT = ly;
  if (fino && !reducido) {
    addEventListener('pointermove', e => { lxT = e.clientX; lyT = e.clientY; luz.classList.add('on'); }, { passive: true });
    $$('.btn--oro').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 8;
        const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
        b.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }
  $$('[data-tilt]').forEach(c => {
    c.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      if (fino && !reducido) c.style.transform = 'rotateX(' + ((.5 - py) * 10).toFixed(2) + 'deg) rotateY(' + ((px - .5) * 10).toFixed(2) + 'deg)';
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  /* ---------------------------------------------------------------
     12. Tu caso: pestañas
     --------------------------------------------------------------- */
  const tabs = $$('#tabs .tab'), paneles = $$('.panel');
  paneles.forEach(p => $$('.pasos li', p).forEach((li, i) => li.style.setProperty('--k', i)));
  function elegir(i, foco) {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    paneles.forEach((p, k) => { p.hidden = k !== i; });
    const inn = $('.panel__in', paneles[i]);
    inn.classList.remove('barre'); void inn.offsetWidth;
    if (!reducido) inn.classList.add('barre');
    if (foco) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(i));
    t.addEventListener('keydown', e => {
      const n = tabs.length; let j = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % n;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + n) % n;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = n - 1;
      if (j > -1) { e.preventDefault(); elegir(j, true); }
    });
  });

  /* ---------------------------------------------------------------
     13. Preguntas: acordeón con altura animada
     --------------------------------------------------------------- */
  $$('.q').forEach(d => {
    const s = $('summary', d), r = $('.q__r', d);
    let busy = false;
    s.addEventListener('click', e => {
      e.preventDefault();
      if (busy) return;
      if (reducido) { d.open = !d.open; d.classList.toggle('abierto', d.open); return; }
      busy = true;
      const ease = 'height .38s cubic-bezier(.2,.8,.2,1)';
      if (!d.open) {
        d.open = true; d.classList.add('abierto');
        const h = r.scrollHeight;
        r.style.height = '0px'; void r.offsetHeight;
        r.style.transition = ease; r.style.height = h + 'px';
        setTimeout(() => { r.style.height = ''; r.style.transition = ''; busy = false; }, 400);
      } else {
        d.classList.remove('abierto');
        r.style.height = r.offsetHeight + 'px'; void r.offsetHeight;
        r.style.transition = ease; r.style.height = '0px';
        setTimeout(() => { d.open = false; r.style.height = ''; r.style.transition = ''; busy = false; }, 400);
      }
    });
    if (d.open) d.classList.add('abierto');
  });

  /* ---------------------------------------------------------------
     14. Formulario → WhatsApp
     --------------------------------------------------------------- */
  const form = $('#form'), fN = $('#fNombre'), fC = $('#fCaso'), cuenta = $('#cuenta');
  const eN = $('#eNombre'), eC = $('#eCaso'), btnTxt = $('#enviarTxt');
  fC.addEventListener('input', () => {
    cuenta.textContent = fC.value.length + ' / ' + (fC.maxLength > 0 ? fC.maxLength : 600);
    if (fC.value.trim().length >= 8) { eC.textContent = ''; fC.closest('.campo').classList.remove('malo'); }
  });
  fN.addEventListener('input', () => {
    if (fN.value.trim().length >= 2) { eN.textContent = ''; fN.closest('.campo').classList.remove('malo'); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!waOK) return;
    const nombre = fN.value.trim(), caso = fC.value.trim();
    let ok = true;
    if (nombre.length < 2) { eN.textContent = 'Escribe tu nombre, por favor.'; fN.closest('.campo').classList.add('malo'); ok = false; }
    if (caso.length < 8) { eC.textContent = 'Cuéntanos al menos una frase.'; fC.closest('.campo').classList.add('malo'); ok = false; }
    if (!ok) { (nombre.length < 2 ? fN : fC).focus(); return; }
    const area = (form.querySelector('input[name="area"]:checked') || {}).value || 'No lo sé';
    const msg = 'Hola, soy ' + nombre + '. Quiero mi consulta legal gratuita.\nÁrea: ' + area + '\nMi situación: ' + caso + '\n(Enviado desde la página web)';
    const previo = btnTxt.textContent;
    btnTxt.textContent = 'Abriendo WhatsApp…';
    window.open(waURL(msg), '_blank', 'noopener');
    setTimeout(() => { btnTxt.textContent = previo; }, 2500);
  });

  /* ---------------------------------------------------------------
     15. Puntos de sección (≥1280)
     --------------------------------------------------------------- */
  const puntos = $$('#puntos a');
  if ('IntersectionObserver' in window) {
    const ioP = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      puntos.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    puntos.forEach(a => { const s = $(a.getAttribute('href')); if (s) ioP.observe(s); });
  }

  /* ---------------------------------------------------------------
     16. Velocidad de scroll → giro más rápido (playbackRate)
     --------------------------------------------------------------- */
  let anims = [], rateAct = 1, giroSuave = 0;
  function recogerAnims() {
    anims = [];
    $$('.gira, .marq__pista, .sello__giro').forEach(el => { try { el.getAnimations().forEach(a => anims.push(a)); } catch (_) { /* sin soporte */ } });
  }
  setTimeout(recogerAnims, 600); setTimeout(recogerAnims, 2600);

  /* ---------------------------------------------------------------
     17. Bucle principal
     --------------------------------------------------------------- */
  const pieGig = $('#pieGig'), pie = $('.pie'), pars = $$('[data-par]');
  const mSec = $('#manifiesto');
  let yPrev = scrollY, tPrev = performance.now(), stuckHero = true;

  function progPin(el) {
    const r = el.getBoundingClientRect(), vh = innerHeight, rango = r.height - vh;
    if (rango <= 0) return { p: 1, r };
    return { p: clamp(-r.top / rango), r };
  }

  function frame(now) {
    const dt = Math.min(.05, (now - tPrev) / 1000); tPrev = now;
    const y = scrollY, vh = innerHeight;
    const vel = Math.abs(y - yPrev); yPrev = y;
    const max = H.scrollHeight - vh;

    // Barra de progreso y header
    H.style.setProperty('--p', (max > 0 ? clamp(y / max) : 0).toFixed(4));
    header.classList.toggle('fijo', y > 40);

    // Velocidad → giros
    giroSuave += (clamp(vel / 12, 0, 5) - giroSuave) * .08;
    const rate = 1 + giroSuave;
    if (Math.abs(rate - rateAct) > .03 && !reducido) { rateAct = rate; anims.forEach(a => { try { a.playbackRate = rate; } catch (_) { /* ignorar */ } }); }

    // Hero
    const hr = hero.getBoundingClientRect();
    if (hr.bottom > 0) {
      const hp = clamp(-hr.top / Math.max(1, hr.height));
      if (!reducido) {
        if (fino) { mx += (punt.nx - mx) * .06; my += (punt.ny - my) * .06; rx = -my * 4; ry = mx * 6; }
        else { ry = Math.sin(now * .0006) * 2; rx = Math.cos(now * .0005) * 1.4; }
        rot.style.transform = 'rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg)';
        anillos.style.transform = 'translate(' + (-mx * 14).toFixed(1) + 'px,' + (-my * 14).toFixed(1) + 'px)';
        polvo(now, dt);
      } else if (stuckHero) { polvo(now, 0); stuckHero = false; }
      escala.style.transform = 'scale(' + (1 + .12 * hp).toFixed(4) + ')';
      escala.style.opacity = (1 - .8 * hp).toFixed(3);
      heroTexto.style.transform = 'translateY(' + (-hp * 60).toFixed(1) + 'px)';
    }

    // Luz del cursor
    if (fino && !reducido) {
      lx += (lxT - lx) * .08; ly += (lyT - ly) * .08;
      luz.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
    }

    // Manifiesto
    const mp = progPin(mSec);
    if (mp.r.bottom > -50 && mp.r.top < vh + 50) manifiesto(reducido ? 1 : mp.p);

    // Balanza
    const bp = progPin(bzSec);
    if (reducido) balanza(1, now);
    else if ((bp.r.bottom > -50 && bp.r.top < vh + 50) || Math.abs(bzProg - bp.p) > .002) balanza(bp.p, now);

    // Expedientes
    const ar = areasSec.getBoundingClientRect();
    if (!reducido && ar.bottom > -100 && ar.top < vh + 100) expedientes();

    // Apertura
    const jp = progPin(justSec);
    if (reducido) justicia(1);
    else if ((jp.r.bottom > -50 && jp.r.top < vh + 50) || Math.abs(jProg - jp.p) > .002) justicia(jp.p);

    // Proceso
    const pr = procLista.getBoundingClientRect();
    if (pr.bottom > -100 && pr.top < vh + 100) proceso();

    // Parallax suave de numerales y símbolos
    if (!reducido) {
      pars.forEach(el => {
        const sec = el.closest('section'); if (!sec) return;
        const off = sec.getBoundingClientRect().top, r = el.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return;
        const par = parseFloat(el.dataset.par) || 0;
        el.style.transform = 'translateY(' + clamp(off * par, -50, 50).toFixed(1) + 'px)';
      });
      // Footer
      const fr = pie.getBoundingClientRect();
      if (fr.top < vh && fr.bottom > 0) {
        const q = clamp((vh - fr.top) / (vh + fr.height));
        pieGig.style.transform = 'translateX(' + lerp(4, -38, q).toFixed(2) + 'vw)';
      }
    }

    raf(frame);
  }
  raf(frame);

  addEventListener('resize', () => { tamanoLienzo(); recogerAnims(); });
  D.addEventListener('visibilitychange', () => { tPrev = performance.now(); });

  // Respaldo final: por si algo del arranque falló, nada queda oculto.
  setTimeout(revelarGeo, 2200);
})();
