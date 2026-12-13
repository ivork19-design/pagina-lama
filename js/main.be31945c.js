(function () {
'use strict';
var doc = document, root = doc.documentElement;
function $(s, r) { return (r || doc).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); }
$$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
(function () {
var ticking = false;
function upd() { root.classList.toggle('is-compact', window.scrollY > 40); ticking = false; }
on(window, 'scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
upd();
})();
(function () {
var header = $('[data-header]');
var canHover = window.matchMedia('(hover: hover) and (min-width: 1000px)');
var all = [];
$$('[data-mega-toggle]').forEach(function (btn) {
var mega = doc.getElementById(btn.getAttribute('aria-controls'));
if (!mega) return;
var hoverTimer = null;
function isOpen() { return !mega.hidden; }
function open() {
clearTimeout(hoverTimer);
all.forEach(function (o) { if (o.btn !== btn) o.close(); });
mega.hidden = false; btn.setAttribute('aria-expanded', 'true');
}
function close(focusBtn) { clearTimeout(hoverTimer); mega.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focusBtn) btn.focus(); }
all.push({ btn: btn, close: close });
on(btn, 'click', function () { isOpen() ? close() : open(); });
on(btn, 'mouseenter', function () { if (!canHover.matches) return; clearTimeout(hoverTimer); hoverTimer = setTimeout(open, 130); });
on(btn, 'mouseleave', function () { if (!canHover.matches) return; clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { if (!mega.matches(':hover')) close(); }, 220); });
on(mega, 'mouseenter', function () { clearTimeout(hoverTimer); });
on(mega, 'mouseleave', function () { if (!canHover.matches) return; hoverTimer = setTimeout(close, 260); });
on(doc, 'keydown', function (e) { if (e.key === 'Escape' && isOpen()) { close(true); } });
on(doc, 'click', function (e) { if (isOpen() && !mega.contains(e.target) && !btn.contains(e.target)) close(); });
on(header, 'focusout', function (e) { if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) close(); });
var items = $$('.mega-item', mega), photos = $$('.mega-photo', mega);
function show(i) {
photos.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-i') === i); });
items.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('data-i') === i); });
}
items.forEach(function (a) {
var i = a.getAttribute('data-i');
on(a, 'mouseenter', function () { show(i); });
on(a, 'focus', function () { show(i); });
});
on(window, 'resize', function () { if (window.innerWidth < 1000 && isOpen()) close(); });
});
})();
(function () {
var btn = $('[data-menu-toggle]'), menu = $('[data-menu]'), header = $('[data-header]');
if (!btn || !menu) return;
var lbl = $('.menu-lbl', btn);
var behind = $$('main, .site-footer, .topbar');
function setOpen(v) {
if (v) { menu.style.setProperty('--menu-top', Math.round(header.getBoundingClientRect().bottom) + 'px'); }
behind.forEach(function (el) { if (v) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
menu.hidden = !v;
btn.setAttribute('aria-expanded', v ? 'true' : 'false');
root.classList.toggle('menu-open', v);
if (lbl) lbl.textContent = v ? 'Cerrar' : 'Menú';
}
on(btn, 'click', function () { setOpen(menu.hidden); });
on(doc, 'keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); } });
$$('a', menu).forEach(function (a) { on(a, 'click', function () { setOpen(false); }); });
$$('[data-mm-toggle]', menu).forEach(function (b) {
var panel = doc.getElementById(b.getAttribute('aria-controls'));
on(b, 'click', function () { var v = panel.hidden; panel.hidden = !v; b.setAttribute('aria-expanded', v ? 'true' : 'false'); });
});
on(window, 'resize', function () { if (window.innerWidth >= 1000 && !menu.hidden) setOpen(false); });
})();
(function () {
var car = $('[data-carousel]');
if (!car) return;
var slides = $$('[data-slide]', car), tabsWrap = $('[data-tabs-car]', car), tabs = $$('.car-tab', car);
var live = $('[data-live]', car), bPause = $('[data-pause]', car), bPrev = $('[data-prev]', car), bNext = $('[data-next]', car);
var n = slides.length;
if (n < 2 || !tabsWrap) return;
var DUR = 6000, cur = 0, elapsed = 0, last = 0, raf = 0;
var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
var userPaused = reduce.matches, holdPress = false, holdFocus = false;
[bPause, bPrev, bNext].forEach(function (b) { if (b) b.hidden = false; });
car.classList.add('is-js');
tabsWrap.setAttribute('role', 'tablist');
tabs.forEach(function (t, i) {
t.parentNode.setAttribute('role', 'presentation');
t.setAttribute('role', 'tab');
t.setAttribute('aria-controls', slides[i].id);
t.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
t.tabIndex = i === 0 ? 0 : -1;
on(t, 'click', function (e) { e.preventDefault(); go(i); });
on(t, 'keydown', function (e) {
var k = e.key, to = null;
if (k === 'ArrowRight') to = (i + 1) % n;
else if (k === 'ArrowLeft') to = (i + n - 1) % n;
else if (k === 'Home') to = 0;
else if (k === 'End') to = n - 1;
else if (k === ' ') { e.preventDefault(); go(i); return; }
if (to !== null) { e.preventDefault(); go(to); tabs[to].focus(); }
});
});
slides.forEach(function (s, i) { s.inert = i !== 0; s.setAttribute('aria-hidden', i === 0 ? 'false' : 'true'); });
var loaded = {};
function loadSlide(i) {
i = (i + n) % n;
if (loaded[i]) return;
loaded[i] = true;
$$('[data-srcset]', slides[i]).forEach(function (el) {
el.setAttribute('srcset', el.getAttribute('data-srcset'));
if (el.tagName === 'IMG') el.src = el.getAttribute('data-src');
});
}
loaded[0] = true;
function loadAll() { for (var i = 1; i < n; i++) loadSlide(i); }
if (doc.readyState === 'complete') setTimeout(loadAll, 800); else on(window, 'load', function () { setTimeout(loadAll, 800); });
function setProgress(p) { tabsWrap.style.setProperty('--p', p.toFixed(3)); }
function go(i) {
i = (i + n) % n;
if (i === cur) return;
loadSlide(i); loadSlide(i + 1);
slides[cur].classList.remove('is-on'); slides[cur].inert = true; slides[cur].setAttribute('aria-hidden', 'true');
tabs[cur].classList.remove('is-on'); tabs[cur].setAttribute('aria-selected', 'false'); tabs[cur].tabIndex = -1;
cur = i;
slides[cur].classList.add('is-on'); slides[cur].inert = false; slides[cur].setAttribute('aria-hidden', 'false');
tabs[cur].classList.add('is-on'); tabs[cur].setAttribute('aria-selected', 'true'); tabs[cur].tabIndex = 0;
if (tabsWrap.scrollWidth > tabsWrap.clientWidth) {
var l = tabs[cur].parentNode.offsetLeft - 8;
tabsWrap.scrollTo({ left: l, behavior: reduce.matches ? 'auto' : 'smooth' });
}
elapsed = 0; last = 0; setProgress(0);
}
function playing() { return !userPaused && !holdPress && !holdFocus && !doc.hidden; }
function frame(t) {
raf = 0;
if (!playing()) { last = 0; return; }
if (!last) last = t;
elapsed += t - last; last = t;
var p = Math.min(1, elapsed / DUR);
setProgress(p);
if (p >= 1) go(cur + 1);
raf = requestAnimationFrame(frame);
}
function sync() {
if (raf) { cancelAnimationFrame(raf); raf = 0; }
last = 0;
if (playing()) raf = requestAnimationFrame(frame);
car.classList.toggle('is-paused', userPaused);
if (bPause) {
bPause.setAttribute('aria-label', userPaused ? 'Reproducir el carrusel' : 'Pausar el carrusel');
bPause.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
}
live.setAttribute('aria-live', userPaused ? 'polite' : 'off');
}
on(bPause, 'click', function () { userPaused = !userPaused; if (!userPaused && elapsed >= DUR) elapsed = 0; sync(); });
on(bPrev, 'click', function () { go(cur - 1); });
on(bNext, 'click', function () { go(cur + 1); });
var stageHold = $('.car-stage', car);
on(stageHold, 'pointerdown', function (e) { if (e.button === 0 || e.pointerType !== 'mouse') { holdPress = true; sync(); } });
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
on(stageHold, ev, function () { if (holdPress) { holdPress = false; sync(); } });
});
on(car, 'focusin', function (e) {
var kb = true;
try { kb = e.target.matches(':focus-visible'); } catch (err) { kb = true; }
holdFocus = kb; sync();
});
on(car, 'focusout', function () { holdFocus = false; sync(); });
on(doc, 'visibilitychange', sync);
if (reduce.addEventListener) reduce.addEventListener('change', function () { userPaused = reduce.matches; sync(); });
var stage = $('.car-stage', car), x0 = null, y0 = null;
on(stage, 'touchstart', function (e) { x0 = e.changedTouches[0].clientX; y0 = e.changedTouches[0].clientY; }, { passive: true });
on(stage, 'touchend', function (e) {
if (x0 === null) return;
var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? cur + 1 : cur - 1);
}, { passive: true });
sync();
})();
(function () {
var list = $('[data-tabs]');
if (!list) return;
var tabs = $$('[role="tab"]', list);
function select(t, focus) {
tabs.forEach(function (x) {
var on_ = x === t;
x.setAttribute('aria-selected', on_ ? 'true' : 'false');
x.tabIndex = on_ ? 0 : -1;
var p = doc.getElementById(x.getAttribute('aria-controls'));
if (p) p.hidden = !on_;
});
if (focus) t.focus();
}
tabs.forEach(function (t, i) {
on(t, 'click', function () { select(t); });
on(t, 'keydown', function (e) {
var k = e.key, n = null;
if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
else if (k === 'ArrowLeft') n = tabs[(i + tabs.length - 1) % tabs.length];
else if (k === 'Home') n = tabs[0];
else if (k === 'End') n = tabs[tabs.length - 1];
if (n) { e.preventDefault(); select(n, true); }
});
});
})();
doc.addEventListener('click', function (e) {
var more = e.target.closest('[data-more]');
if (more) {
$$('.vth[hidden]', more.parentNode).forEach(function (b) { b.hidden = false; });
more.hidden = true;
return;
}
var th = e.target.closest('.vth');
if (!th) return;
var cell = th.closest('.cell');
var img = $('.cell-photo', cell);
if (!img) return;
img.src = th.getAttribute('data-src');
var ss = th.getAttribute('data-srcset');
if (ss) img.setAttribute('srcset', ss); else img.removeAttribute('srcset');
img.width = +th.getAttribute('data-w'); img.height = +th.getAttribute('data-h');
var n = th.getAttribute('data-n');
img.alt = th.getAttribute('data-p') + (n ? ', ' + n : '');
$$('.vth', cell).forEach(function (b) { b.setAttribute('aria-pressed', b === th ? 'true' : 'false'); });
var vn = $('[data-varname]', cell);
if (vn) vn.textContent = n;
});
(function () {
var dlg = null, img, tTitle, tVar, tDet, tCount, strip, prevB, nextB;
var list = [], idx = 0, detalle = '', opener = null;
function build() {
dlg = doc.createElement('dialog');
dlg.className = 'lb';
dlg.setAttribute('aria-labelledby', 'lb-t');
dlg.innerHTML =
'<div class="lb-stage">' +
'<button class="lb-nav lb-prev" type="button" aria-label="Foto anterior"><svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
'<img class="lb-img" alt="">' +
'<button class="lb-nav lb-next" type="button" aria-label="Foto siguiente"><svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
'<button class="lb-close" type="button" aria-label="Cerrar"><svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
'</div>' +
'<div class="lb-info"><p class="lb-count num"></p><h2 class="lb-t" id="lb-t"></h2><p class="lb-v"></p><p class="lb-d"></p><div class="lb-strip" role="group" aria-label="Variantes"></div></div>';
doc.body.appendChild(dlg);
img = $('.lb-img', dlg); tTitle = $('.lb-t', dlg); tVar = $('.lb-v', dlg); tDet = $('.lb-d', dlg);
tCount = $('.lb-count', dlg); strip = $('.lb-strip', dlg); prevB = $('.lb-prev', dlg); nextB = $('.lb-next', dlg);
on(prevB, 'click', function () { go(-1); });
on(nextB, 'click', function () { go(1); });
on($('.lb-close', dlg), 'click', function () { dlg.close(); });
on(dlg, 'click', function (e) { if (e.target === dlg) dlg.close(); });
on(dlg, 'close', function () { root.classList.remove('lb-open'); if (opener && opener.focus) opener.focus(); });
on(dlg, 'keydown', function (e) {
if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
});
var x0 = null;
var stage = $('.lb-stage', dlg);
on(stage, 'touchstart', function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
on(stage, 'touchend', function (e) {
if (x0 === null) return;
var dx = e.changedTouches[0].clientX - x0; x0 = null;
if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
}, { passive: true });
}
function render() {
var v = list[idx];
img.src = v.getAttribute('data-big');
img.width = +v.getAttribute('data-bw'); img.height = +v.getAttribute('data-bh');
var name = v.getAttribute('data-p'), vn = v.getAttribute('data-n');
img.alt = name + (vn ? ', ' + vn : '');
tTitle.textContent = name;
tVar.textContent = vn || '';
tVar.hidden = !vn;
tDet.textContent = detalle;
tDet.hidden = !detalle;
var multi = list.length > 1;
tCount.textContent = multi ? (idx + 1) + ' de ' + list.length : '';
tCount.hidden = !multi;
prevB.hidden = nextB.hidden = !multi;
strip.hidden = !multi;
$$('button', strip).forEach(function (b, i) { b.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
}
function go(d) { idx = (idx + d + list.length) % list.length; render(); }
function open(trigger) {
if (!dlg) build();
if (typeof dlg.showModal !== 'function') return; // navegador muy viejo sin <dialog>: no se amplía, pero no hay error
var box = trigger.closest('.cell, .mu');
if (!box) return;
list = $$('[data-v]', box);
if (!list.length) return;
var pressed = trigger.hasAttribute('data-v') ? trigger : $('.vth[aria-pressed="true"]', box);
idx = Math.max(0, list.indexOf(pressed));
var d = $('.cell-det, .mu-d', box);
detalle = d ? d.textContent : '';
strip.innerHTML = '';
if (list.length > 1) {
list.forEach(function (v, i) {
var b = doc.createElement('button');
b.type = 'button';
b.setAttribute('aria-label', v.getAttribute('data-n') || ('Foto ' + (i + 1)));
var im = doc.createElement('img');
im.src = v.getAttribute('data-src'); im.alt = ''; im.loading = 'lazy';
b.appendChild(im);
on(b, 'click', function () { idx = i; render(); });
strip.appendChild(b);
});
}
opener = trigger;
render();
root.classList.add('lb-open');
dlg.showModal();
}
on(doc, 'click', function (e) {
var t = e.target.closest('[data-open]');
if (t) { e.preventDefault(); open(t); }
});
})();
(function () {
var bar = $('[data-filtros]');
if (!bar) return;
var cells = $$('.cell-calc'), count = $('[data-count]'), lbl = $('[data-count-l]'), none = $('[data-nada]');
$$('[data-filter]', bar).forEach(function (b) {
on(b, 'click', function () {
var f = b.getAttribute('data-filter');
$$('[data-filter]', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
var n = 0;
cells.forEach(function (c) {
var ok = f === 'all' || (' ' + (c.getAttribute('data-tags') || '') + ' ').indexOf(' ' + f + ' ') > -1;
c.hidden = !ok;
if (ok) n++;
});
count.textContent = n;
lbl.textContent = n === 1 ? 'modelo' : 'modelos';
if (none) none.hidden = n > 0;
});
});
})();
(function () {
var nav = $('[data-subnav]');
if (!nav || !('IntersectionObserver' in window)) return;
var links = $$('a[data-g]', nav), scroller = $('ul', nav);
var map = {};
links.forEach(function (a) { map[a.getAttribute('data-g')] = a; });
var visible = {};
function paint() {
var cur = null;
links.forEach(function (a) { var id = a.getAttribute('data-g'); if (visible[id] && !cur) cur = a; });
links.forEach(function (a) { a.classList.toggle('is-on', a === cur); if (a === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
if (cur && scroller) {
var l = cur.offsetLeft - scroller.offsetLeft, w = cur.offsetWidth;
if (l < scroller.scrollLeft || l + w > scroller.scrollLeft + scroller.clientWidth) scroller.scrollTo({ left: l - 16, behavior: 'smooth' });
}
}
var io = new IntersectionObserver(function (entries) {
entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
paint();
}, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
links.forEach(function (a) { var s = doc.getElementById(a.getAttribute('data-g')); if (s) io.observe(s); });
})();
(function () {
var btn = $('[data-share]');
if (!btn) return;
var msg = $('[data-share-msg]');
function flash(t) { if (!msg) return; msg.textContent = t; msg.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(function () { msg.hidden = true; }, 2800); }
on(btn, 'click', function () {
var data = { title: btn.getAttribute('data-title') || doc.title, url: location.href.split('#')[0] };
if (navigator.share) { navigator.share(data).catch(function () {}); return; }
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(data.url).then(function () { flash('Link copiado'); }, function () { window.prompt('Copiá este link', data.url); });
} else { window.prompt('Copiá este link', data.url); }
});
})();
(function () {
var form = $('[data-form]');
if (!form) return;
var status = $('[data-status]', form), ts = $('[data-ts]', form), sel = $('[data-linea]', form);
var igA = $('a[href^="https://www.instagram.com/"]');
var igLink = igA ? igA.href : 'https://www.instagram.com/lamasrl_/';
function now() { return window.performance && performance.now ? performance.now() : Date.now(); }
var t0 = now();
$$('.form-flash', form).forEach(function (el) { el.parentNode.removeChild(el); });
var q = window.URLSearchParams ? new URLSearchParams(location.search) : { get: function () { return null; } };
var pedida = q.get('linea');
if (pedida && sel) $$('option', sel).forEach(function (o) { if (o.value === pedida) sel.value = pedida; });
var MSG = {
ok: 'Gracias, recibimos tu consulta. Te vamos a responder a la brevedad.',
error: 'No pudimos enviar el mensaje. Probá de nuevo en unos minutos o escribinos por ',
rapido: 'Esperá unos segundos y volvé a tocar «Enviar consulta».',
limite: 'Recibimos varios envíos seguidos desde tu conexión. Probá de nuevo en unos minutos o escribinos por ',
campos: 'Revisá los campos marcados.'
};
function say(text, err, conIg) {
status.hidden = false;
status.classList.toggle('is-err', !!err);
status.textContent = text;
if (conIg) {
var a = doc.createElement('a');
a.href = igLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Instagram';
status.appendChild(a);
status.appendChild(doc.createTextNode('.'));
}
}
function sayError(code) {
if (code === 'rapido') say(MSG.rapido, true);
else if (code === 'limite') say(MSG.limite, true, true);
else if (code === 'validacion') say(MSG.campos, true);
else say(MSG.error, true, true);
}
if (q.get('enviado') === '1') say(MSG.ok, false);
else if (q.get('error')) sayError(q.get('error'));
function fieldErr(input, text) {
var wrap = input.closest('.field'), err = $('#' + input.id + '-err', form);
if (wrap) wrap.classList.toggle('has-err', !!text);
if (err) { err.hidden = !text; err.textContent = text || ''; }
if (text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
}
function validate() {
var first = null;
$$('[required]', form).forEach(function (el) {
var v = el.value.trim(), msg = '';
if (!v) msg = el.tagName === 'SELECT' ? 'Elegí una opción.' : 'Completá este campo.';
else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Revisá el email: parece incompleto.';
fieldErr(el, msg);
if (msg && !first) first = el;
});
return first;
}
$$('input, select, textarea', form).forEach(function (el) {
function recheck() { if (el.hasAttribute('required') && el.closest('.has-err')) validate(); }
on(el, 'input', recheck);
on(el, 'change', recheck);
});
function serverErrs(campos) {
var first = null;
Object.keys(campos || {}).forEach(function (name) {
var el = form.elements[name];
if (!el || !el.id || typeof campos[name] !== 'string') return;
fieldErr(el, campos[name]);
if (!first) first = el;
});
if (first) first.focus();
}
on(form, 'submit', function (e) {
if (form.classList.contains('is-sending')) { e.preventDefault(); return; } // evita doble envío
var bad = validate();
if (bad) { e.preventDefault(); bad.focus(); say(MSG.campos, true); return; }
ts.value = String(Math.round(now() - t0));
if (!window.fetch || !window.FormData) return; // envío normal (el PHP redirige de vuelta a esta página)
e.preventDefault();
form.classList.add('is-sending');
say('Enviando…', false);
var ctrl = window.AbortController ? new AbortController() : null;
var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 25000) : 0;
fetch(form.getAttribute('data-endpoint') || form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, credentials: 'same-origin', signal: ctrl ? ctrl.signal : undefined })
.finally(function () { clearTimeout(timer); })
.then(function (r) { return r.json().then(function (j) { return { ok: r.ok && !!j && j.ok === true, j: j || {} }; }, function () { return { ok: false, j: {} }; }); })
.then(function (res) {
form.classList.remove('is-sending');
if (res.ok) {
form.reset(); t0 = now();
if (sel && form.getAttribute('data-default')) sel.value = form.getAttribute('data-default');
say(MSG.ok, false);
return;
}
if (res.j.error === 'validacion') serverErrs(res.j.campos);
sayError(res.j.error);
})
.catch(function () {
form.classList.remove('is-sending');
sayError('');
});
});
})();
(function () {
var grids = $$('.cells').filter(function (g) { return $('.cell-fill', g); });
if (!grids.length) return;
function fit(g) {
var fill = $('.cell-fill', g);
var cols = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length;
var n = $$('.cell', g).filter(function (c) { return !c.hidden; }).length;
var r = cols > 1 ? n % cols : 0;
var hide = !n || !r;
var span = hide ? '' : 'span ' + (cols - r);
if (fill.style.gridColumn !== span) fill.style.gridColumn = span;
if (fill.hidden !== hide) fill.hidden = hide; // solo si cambia: evita bucles con el MutationObserver
}
function all() { grids.forEach(fit); }
all();
if (window.ResizeObserver) { var ro = new ResizeObserver(function () { requestAnimationFrame(all); }); grids.forEach(function (g) { ro.observe(g); }); }
else on(window, 'resize', all);
if (window.MutationObserver) { var mo = new MutationObserver(all); grids.forEach(function (g) { mo.observe(g, { subtree: true, attributes: true, attributeFilter: ['hidden'] }); }); }
})();
})();