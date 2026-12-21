/* =====================================================================
   ESP — Selector de color de pantalla (tema) · compartido por todas las apps
   Basado en el tema.js del BOM Simulator (v2026.12.14-r1).
   Archivo aparte: no cambia ninguna función de la página.
   - Cambia las variables de color (--bg, --card, --text…) con todos sus alias.
   - Los colores escritos directo en la página (<style> y style="") se ajustan
     en el navegador: en los temas oscuros toman el tono del tema y en Claro
     se convierten a colores legibles sobre blanco. Al cambiar de tema se
     restauran los originales.
   - La elección se guarda en este navegador (localStorage 'espTema';
     si no existe, se usa 'bomTema').
   ===================================================================== */
(function () {
  'use strict';
  if (window.__espTema) return; window.__espTema = true;
  var TEMA_VERSION = 'v2026.12.19-r1';
  var KEY = 'espTema';

  // ---------- Temas ----------
  var TEMAS = {
    oscuro: { es: 'Oscuro (actual)', en: 'Dark (current)', ko: '다크 (현재)', muestra: '#0f1117', modo: 'none', vars: null },
    marino: { es: 'Azul marino', en: 'Navy blue', ko: '네이비', muestra: '#0b1f3a', modo: 'tint', tono: { h: 217, s: 0.62 },
      vars: { bg: '#0a1830', card: '#0f2242', card2: '#152c52', border: '#22406e', border2: '#2b4f85', text: '#e3ecfb', muted: '#8fa6cf', text3: '#4a6390' } },
    grafito: { es: 'Gris grafito', en: 'Graphite gray', ko: '그래파이트', muestra: '#1e2126', modo: 'tint', tono: { h: 220, s: 0.09 },
      vars: { bg: '#16181c', card: '#1e2126', card2: '#262a30', border: '#343a43', border2: '#414955', text: '#e6e8eb', muted: '#9aa3ae', text3: '#5c6470', accent: '#5fb0ff' } },
    verde: { es: 'Verde bosque', en: 'Forest green', ko: '포레스트 그린', muestra: '#0e2019', modo: 'tint', tono: { h: 155, s: 0.38 },
      vars: { bg: '#0a1712', card: '#0e2019', card2: '#132a21', border: '#1f4033', border2: '#295240', text: '#e0f2ea', muted: '#8fb8a6', text3: '#4c7564' } },
    claro: { es: 'Claro', en: 'Light', ko: '라이트', muestra: '#f4f6fa', modo: 'light',
      vars: { bg: '#f4f6fa', card: '#ffffff', card2: '#eef1f6', border: '#d5dce8', border2: '#c3cdde', text: '#1c2433', muted: '#566279', text3: '#8a95a8',
        accent: '#1565c0', green: '#0a8f4a', red: '#d32f2f', yellow: '#b26a00', orange: '#c2570c', purple: '#6a3fc1', teal: '#00838f' } }
  };
  // Nombres que usa cada app para el mismo color
  var ALIAS = {
    bg: ['bg'], card: ['card', 'bg2'], card2: ['card2', 'bg3', 'bg4'], border: ['border', 'bd'], border2: ['border2'],
    text: ['text', 'tx'], muted: ['muted', 'text2', 't2'], text3: ['text3'],
    accent: ['accent', 'ac', 'blue', 'accent2'], green: ['green', 'gr', 'green2'], red: ['red', 'rd'],
    yellow: ['yellow', 'yl', 'amber'], orange: ['orange'], purple: ['purple'], teal: ['teal', 'cyan']
  };

  // ---------- Idioma ----------
  function lang() {
    var ks = ['mes-lang', 'bm-lang', 'palletLang', 'autoChkLang', 'lang'];
    try { for (var i = 0; i < ks.length; i++) { var v = localStorage.getItem(ks[i]); if (v && /^(es|en|ko)/.test(v)) return v.slice(0, 2); } } catch (e) {}
    var h = (document.documentElement.lang || '').slice(0, 2); return /^(es|en|ko)$/.test(h) ? h : 'es';
  }
  var TXT = { es: { titulo: 'Color de pantalla', btn: '🎨 Color' }, en: { titulo: 'Screen color', btn: '🎨 Color' }, ko: { titulo: '화면 색상', btn: '🎨 색상' } };
  function tx(k) { return (TXT[lang()] || TXT.es)[k]; }
  function actual() {
    var t = null;
    try { t = localStorage.getItem(KEY) || localStorage.getItem('bomTema'); } catch (e) {}
    return TEMAS[t] ? t : 'oscuro';
  }

  // ---------- Utilidades de color ----------
  function hex2rgb(h) {
    h = h.slice(1); if (h.length === 3 || h.length === 4) h = h.split('').map(function (c) { return c + c; }).join('');
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  function parse(tok) {
    tok = tok.trim().toLowerCase();
    if (tok === 'white') return { r: 255, g: 255, b: 255, a: 1 };
    if (tok === 'black') return { r: 0, g: 0, b: 0, a: 1 };
    if (tok.charAt(0) === '#') return hex2rgb(tok);
    var m = tok.match(/rgba?\(([^)]*)\)/); if (!m) return null;
    var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (p.length < 3 || p.some(isNaN)) return null;
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function toHsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return { h: h, s: s, l: l, a: c.a };
  }
  function fromHsl(o) {
    var h = o.h / 360, s = Math.max(0, Math.min(1, o.s)), l = Math.max(0, Math.min(1, o.l)), r, g, b;
    if (!s) { r = g = b = l; } else {
      var f = function (p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3);
    }
    var R = Math.round(r * 255), G = Math.round(g * 255), B = Math.round(b * 255);
    if (o.a < 1) return 'rgba(' + R + ',' + G + ',' + B + ',' + (+o.a.toFixed(3)) + ')';
    return '#' + [R, G, B].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  }
  var COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b/g;

  // Conversión de un color según su papel (fondo / texto / borde) y el modo del tema
  function mapColor(tok, rol, T, keepLight) {
    var c = parse(tok); if (!c) return tok;
    var o = toHsl(c);
    if (o.a === 0) return tok;
    if (T.modo === 'tint') {
      // Solo los fondos y bordes oscuros neutros toman el tono del tema
      if (rol !== 'fg' && o.l < 0.34 && o.s < 0.42) { o.h = T.tono.h; o.s = T.tono.s * (o.l < 0.04 ? 0.5 : 1); return fromHsl(o); }
      return tok;
    }
    // ---- Claro ----
    if (rol === 'bg') {
      if (o.l > 0.92 && o.a < 1 && o.s < 0.2) { o.l = 0.1; o.a = Math.min(0.08, o.a * 1.2); return fromHsl(o); } // brillo blanco sobre oscuro → sombra suave
      if (o.l <= 0.06 && o.a < 1) return tok;                                    // velos negros (modales) se quedan
      if (o.l < 0.36) { if (o.s > 0.25) { o.s = Math.min(o.s, 0.55); o.l = 0.93 + o.l * 0.15; } else { o.s = Math.min(o.s, 0.2); o.l = 0.955 + o.l * 0.14; } return fromHsl(o); }
      if (o.l < 0.72 && o.s < 0.15) { o.l = 0.88; return fromHsl(o); }
      return tok;
    }
    if (rol === 'bd') {
      if (o.l < 0.42) { o.s = Math.min(o.s, 0.3); o.l = 0.84 - o.l * 0.25; return fromHsl(o); }
      if (o.l > 0.9 && o.s < 0.2) { o.l = 0.72; return fromHsl(o); }
      return tok;
    }
    // texto
    if (keepLight) return tok;
    if (o.l > 0.68 && o.s < 0.35) { o.l = 0.13 + (1 - o.l) * 0.55; return fromHsl(o); }
    if (o.s < 0.25) { if (o.l > 0.4) { o.l = Math.max(0.28, o.l - 0.2); return fromHsl(o); } return tok; }
    if (o.l > 0.38) { o.l = (o.h > 40 && o.h < 70) ? 0.3 : 0.36; o.s = Math.min(1, o.s); return fromHsl(o); }
    return tok;
  }
  function rolDe(prop) {
    if (prop === 'color' || prop === 'fill' || prop === 'stroke' || prop === 'caret-color' || prop === '-webkit-text-fill-color') return 'fg';
    if (prop.indexOf('background') === 0) return 'bg';
    if (prop.indexOf('border') === 0 && prop.indexOf('color') > 0) return 'bd';
    if (prop === 'outline-color') return 'bd';
    return null;
  }
  function resolverVar(v) {
    var m = String(v || '').match(/var\((--[\w-]+)/); if (!m) return v;
    return getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || v;
  }
  // ¿El fondo de esta misma regla es un color vivo (botón)? Entonces su texto blanco se queda blanco
  function fondoVivo(style) {
    // Con var() en el atajo "background", el navegador deja vacíos background-color/-image: se lee el atajo
    var b = resolverVar(style.getPropertyValue('background-color') || style.getPropertyValue('background')) || '';
    if (!b || b === 'transparent') { var bi = style.getPropertyValue('background-image') || ''; var mm = bi.match(COLOR_RE); b = mm ? mm[0] : resolverVar(bi); }
    var t = (String(b).match(COLOR_RE) || [])[0]; if (!t) return false;
    var c = parse(t); if (!c || c.a < 0.6) return false; var o = toHsl(c);
    return o.s > 0.35 && o.l > 0.22 && o.l < 0.72;
  }
  // Cambia los colores de una declaración CSS; guarda el original para restaurar
  function procesarEstilo(style, T, cambios, dueno) {
    var props = [], i;
    for (i = 0; i < style.length; i++) { var p = style[i]; if (p.indexOf('--') !== 0 && rolDe(p)) props.push(p); }
    if (!props.length) return;
    var vivo = T.modo === 'light' && fondoVivo(style);
    props.forEach(function (p) {
      var v = style.getPropertyValue(p); if (!v || v.indexOf('var(') >= 0 && !COLOR_RE.test(v)) { COLOR_RE.lastIndex = 0; return; }
      COLOR_RE.lastIndex = 0;
      var rol = rolDe(p), nv = v.replace(COLOR_RE, function (tok) { return mapColor(tok, rol, T, vivo); });
      if (nv !== v) { var pr = style.getPropertyPriority(p); cambios.push([style, p, v, pr, dueno]); style.setProperty(p, nv, pr); }
    });
  }

  // ---------- Estado de los cambios aplicados ----------
  var CAMB = [], hojasHechas = (typeof WeakSet !== 'undefined') ? new WeakSet() : null, inlineSig = (typeof WeakMap !== 'undefined') ? new WeakMap() : null, temaActivo = null;

  function procesarReglas(reglas, T) {
    for (var i = 0; i < reglas.length; i++) {
      var r = reglas[i];
      if (r.style && r.selectorText) procesarEstilo(r.style, T, CAMB, null);
      else if (r.cssRules) procesarReglas(r.cssRules, T);
    }
  }
  function procesarHojas(T) {
    if (!T || T.modo === 'none') return;
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i];
      if (sh.ownerNode && sh.ownerNode.id === 'espTemaCss') continue;
      if (hojasHechas && hojasHechas.has(sh)) continue;
      var rs = null; try { rs = sh.cssRules; } catch (e) { continue; } // hojas de otro dominio: se ignoran
      if (!rs) continue; procesarReglas(rs, T); if (hojasHechas) hojasHechas.add(sh);
    }
  }
  function procesarInline(raiz, T) {
    if (!raiz || !raiz.querySelectorAll || !T || T.modo === 'none') return;
    var els = [];
    if (raiz.nodeType === 1 && raiz.hasAttribute('style')) els.push(raiz);
    var q = raiz.querySelectorAll('[style]'); for (var i = 0; i < q.length; i++) els.push(q[i]);
    els.forEach(function (el) {
      if (el.id === 'espTemaWrap' || (el.closest && el.closest('#espTemaWrap'))) return;
      var sig = el.getAttribute('style'); if (inlineSig && inlineSig.get(el) === sig) return;
      var antes = CAMB.length; procesarEstilo(el.style, T, CAMB, el);
      if (inlineSig) inlineSig.set(el, el.getAttribute('style'));
      if (CAMB.length === antes && inlineSig) inlineSig.set(el, sig);
    });
  }
  function restaurar() {
    for (var i = CAMB.length - 1; i >= 0; i--) { var c = CAMB[i]; try { c[0].setProperty(c[1], c[2], c[3]); } catch (e) {} }
    CAMB = []; hojasHechas = (typeof WeakSet !== 'undefined') ? new WeakSet() : null; inlineSig = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  }

  // ---------- Gráficas (Chart.js): colores de ejes, rejilla y leyenda ----------
  function ajustarObj(o, T, prof) {
    if (!o || typeof o !== 'object' || prof > 6) return;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === 'string' && /^(color|borderColor)$/.test(k) && COLOR_RE.test(v)) {
        COLOR_RE.lastIndex = 0;
        if (!o.__espOrig) { try { Object.defineProperty(o, '__espOrig', { value: {}, enumerable: false, writable: true }); } catch (e) {} }
        if (o.__espOrig && !(k in o.__espOrig)) o.__espOrig[k] = v;
        var orig = o.__espOrig ? o.__espOrig[k] : v;
        o[k] = T.modo === 'none' ? orig : orig.replace(COLOR_RE, function (t) { return mapColor(t, k === 'color' && prof > 1 && /grid/.test(o.__espPath || '') ? 'bd' : 'fg', T, false); });
      } else if (v && typeof v === 'object' && !Array.isArray(v) && k !== 'data' && k !== 'datasets') {
        try { Object.defineProperty(v, '__espPath', { value: k, enumerable: false, writable: true }); } catch (e) {}
        ajustarObj(v, T, prof + 1);
      }
      COLOR_RE.lastIndex = 0;
    });
  }
  var chartListo = false;
  function engancharChart() {
    if (chartListo || !window.Chart || !window.Chart.register) return;
    chartListo = true;
    try {
      window.Chart.register({ id: 'espTema', beforeUpdate: function (ch) { var T = TEMAS[temaActivo] || TEMAS.oscuro; if (T.modo !== 'light' && !(ch.options && ch.options.__espTocado)) return; ajustarObj(ch.options.scales, T, 1); ajustarObj(ch.options.plugins, T, 1); try { Object.defineProperty(ch.options, '__espTocado', { value: true, enumerable: false, writable: true }); } catch (e) {} } });
    } catch (e) {}
  }
  function refrescarCharts() {
    engancharChart();
    try { var C = window.Chart; if (C && C.instances) Object.keys(C.instances).forEach(function (k) { try { C.instances[k].update(); } catch (e) {} }); } catch (e) {}
  }

  // ---------- Aplicar tema ----------
  function aplicar(id) {
    var T = TEMAS[id] || TEMAS.oscuro, st = document.getElementById('espTemaCss');
    if (!st) { st = document.createElement('style'); st.id = 'espTemaCss'; (document.head || document.documentElement).appendChild(st); }
    var css = '';
    if (T.vars) {
      var dec = [];
      Object.keys(T.vars).forEach(function (k) { (ALIAS[k] || [k]).forEach(function (a) { dec.push('--' + a + ':' + T.vars[k]); }); });
      css += 'html:root{' + dec.join(';') + '}';
      css += 'html body{background-color:var(--bg)!important;color:var(--text)}';
    }
    if (T.modo === 'light') css += '\nhtml:root{color-scheme:light}input,select,textarea{color-scheme:light}';
    st.textContent = css;
    document.documentElement.setAttribute('data-esp-tema', id);
    if (temaActivo !== null) restaurar();
    temaActivo = id;
    if (T.modo !== 'none' && document.body) { procesarHojas(T); procesarInline(document.body, T); }
    refrescarCharts();
  }

  // ---------- Botón y menú ----------
  function guardar(id) { try { localStorage.setItem(KEY, id); } catch (e) {} aplicar(id); pintarMenu(); }
  function pintarMenu() {
    var m = document.getElementById('espTemaMenu'); if (!m) return;
    var a = actual(), l = lang();
    m.innerHTML = '<div style="font-size:11px;font-weight:700;color:var(--muted,#8b96a8);margin-bottom:6px">' + tx('titulo') + '</div>' +
      Object.keys(TEMAS).map(function (id) {
        var T = TEMAS[id];
        return '<div data-tema="' + id + '" style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;cursor:pointer;font-size:12px;' +
          (id === a ? 'background:var(--card2,#22263a);font-weight:700' : '') + '"><span style="width:16px;height:16px;border-radius:4px;border:1px solid var(--border,#2e3347);background:' + T.muestra + '"></span>' +
          (T[l] || T.es) + (id === a ? ' ✓' : '') + '</div>';
      }).join('') +
      '<div style="font-size:10px;color:var(--muted,#8b96a8);margin-top:6px;text-align:right">' + TEMA_VERSION + '</div>';
    m.querySelectorAll('[data-tema]').forEach(function (d) { d.onclick = function (e) { e.stopPropagation(); guardar(d.getAttribute('data-tema')); m.style.display = 'none'; }; });
  }
  function visible(el) { return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)) && getComputedStyle(el).visibility !== 'hidden'; }
  // Dónde va el botón: antes de Salir; si no hay, antes de los idiomas; si tampoco, flotante arriba a la derecha
  function buscarAncla() {
    var wrap = document.getElementById('espTemaWrap');
    var cands = document.querySelectorAll('button,a,span,div[onclick]'), i, el;
    for (i = 0; i < cands.length; i++) {
      el = cands[i]; if (wrap && wrap.contains(el)) continue;
      var oc = el.getAttribute('onclick') || '', txt = (el.textContent || '').trim();
      if ((/\b(logout|doLogout|doLogoutBom|cerrarSesion)\s*\(|signOut\s*\(/.test(oc) || (/^[^\wÀ-ÿ]*(salir|logout|sign out|로그아웃)\b/i.test(txt) && txt.length < 20 && el.children.length < 3)) && visible(el)) return el;
    }
    var L = document.querySelector('#langs') || document.querySelector('.langs');
    if (L && visible(L)) return { el: L, dentro: true };
    var lb = document.querySelectorAll('.lang-btn');
    for (i = 0; i < lb.length; i++) if (visible(lb[i])) { var p = lb[i].parentNode; return (p && p.querySelectorAll('.lang-btn').length > 1 && p !== document.body) ? { el: p, dentro: true } : lb[i]; }
    return null;
  }
  function crearBoton() {
    var cont = document.createElement('span'); cont.id = 'espTemaWrap';
    cont.style.cssText = 'position:relative;display:inline-block;vertical-align:middle;margin-right:6px';
    cont.innerHTML = '<button id="espTemaBtn" type="button" style="background:var(--card2,#22263a);border:1px solid var(--border,#2e3347);color:var(--text,#e8eaf0);border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;width:auto;margin:0;line-height:1.3">' + tx('btn') + '</button>' +
      '<div id="espTemaMenu" style="display:none;position:absolute;right:0;top:calc(100% + 6px);min-width:190px;background:var(--card,#1a1d27);border:1px solid var(--border,#2e3347);border-radius:10px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,.35);z-index:99999;color:var(--text,#e8eaf0);text-align:left"></div>';
    var btn = cont.querySelector('#espTemaBtn'), menu = cont.querySelector('#espTemaMenu');
    btn.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); btn.textContent = tx('btn'); pintarMenu(); menu.style.display = menu.style.display === 'none' ? 'block' : 'none'; });
    document.addEventListener('click', function (e) { if (!cont.contains(e.target)) menu.style.display = 'none'; });
    return cont;
  }
  function colocar() {
    if (!document.body) return;
    var cont = document.getElementById('espTemaWrap') || crearBoton();
    // Atajo: si sigue junto a un Salir o idiomas visibles, no se busca de nuevo (páginas que repintan cada segundo)
    if (cont.parentNode && cont.style.position !== 'fixed' && visible(cont)) {
      var sigEl = cont.nextElementSibling, oc0 = sigEl ? (sigEl.getAttribute('onclick') || '') : '';
      if (sigEl && visible(sigEl) && (/logout|signOut|cerrarSesion/i.test(oc0) || /lang/.test(sigEl.className || '') || /^[^\wÀ-ÿ]*(salir|logout)/i.test((sigEl.textContent || '').trim()))) return;
    }
    var a = buscarAncla(), dentro = false;
    if (a && a.el) { dentro = a.dentro; a = a.el; }
    if (a) {
      // Antes de Salir, o como primer elemento dentro del grupo de idiomas
      var padre = dentro ? a : a.parentNode, sig = dentro ? a.firstChild : a;
      var yaEsta = dentro ? (padre.firstChild === cont) : (cont.parentNode === padre && cont.nextSibling === a);
      if (!yaEsta) { cont.style.position = 'relative'; cont.style.top = cont.style.right = cont.style.bottom = ''; cont.style.zIndex = ''; cont.style.marginRight = '6px'; if (sig !== cont) padre.insertBefore(cont, sig); }
    } else if (cont.parentNode !== document.body || cont.style.position !== 'fixed') {
      // Sin Salir ni idiomas: flotante abajo a la derecha (arriba tapaba los indicadores de algunas pantallas)
      cont.style.position = 'fixed'; cont.style.top = 'auto'; cont.style.bottom = '10px'; cont.style.right = '10px'; cont.style.zIndex = '99998'; cont.style.marginRight = '0';
      document.body.appendChild(cont);
    }
    var b = document.getElementById('espTemaBtn'); if (b && b.textContent !== tx('btn')) b.textContent = tx('btn');
    // El menú abre hacia arriba cuando el botón está flotando abajo
    var mn = document.getElementById('espTemaMenu');
    if (mn) { var abajo = cont.style.position === 'fixed'; mn.style.top = abajo ? 'auto' : 'calc(100% + 6px)'; mn.style.bottom = abajo ? 'calc(100% + 6px)' : 'auto'; }
  }

  // ---------- Observador: nuevas pantallas, filas y estilos ----------
  var tColocar = null;
  function iniciar() {
    aplicar(actual());
    colocar();
    var mo = new MutationObserver(function (muts) {
      var T = TEMAS[temaActivo] || TEMAS.oscuro, hojas = false;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.target && m.target.closest && m.target.closest('#espTemaWrap')) continue;
        if (T.modo !== 'none') {
          if (m.type === 'attributes' && m.attributeName === 'style') procesarInline(m.target, T);
          else if (m.type === 'childList') for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType !== 1) continue; if (n.tagName === 'STYLE' || n.tagName === 'LINK') hojas = true; else procesarInline(n, T); }
        }
      }
      if (hojas) setTimeout(function () { procesarHojas(TEMAS[temaActivo]); }, 50);
      if (!chartListo && window.Chart) refrescarCharts();
      clearTimeout(tColocar); tColocar = setTimeout(colocar, 250);
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    window.addEventListener('load', function () { procesarHojas(TEMAS[temaActivo]); refrescarCharts(); colocar(); });
  }

  window.espTema = function (id) { guardar(id); };
  window.bomTema = window.bomTema || window.espTema;
  aplicar(actual()); // variables antes de pintar, para que no parpadee
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  try { console.log('[Tema] ' + TEMA_VERSION + ' — tema actual: ' + actual()); } catch (e) {}
})();
