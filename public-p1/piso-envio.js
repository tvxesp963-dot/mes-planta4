// [2026-12-21] Selector de fecha de envío para las pantallas de piso (ASSY, Medio proceso, Bundle P3)
// Solo aparece cuando el plan trae 2 o más fechas de envío con pendiente. Por defecto: el envío más próximo.
// Cada PC recuerda su selección (localStorage). "Todos" muestra el plan completo como antes.
(function(){
  var KEY = 'pisoEnvioSel';
  var TXT = {
    es: { env: 'Envío', todos: 'Todos', mod: 'modelo', mods: 'modelos', pzs: 'pzas' },
    en: { env: 'Ship date', todos: 'All', mod: 'model', mods: 'models', pzs: 'pcs' },
    ko: { env: '출하일', todos: '전체', mod: '모델', mods: '모델', pzs: '개' }
  };
  var sel = null; try { sel = localStorage.getItem(KEY); } catch (e) {}
  var activo = null, grupos = [], total = { pzs: 0, mods: 0 };

  function L(){ var l = (typeof lang !== 'undefined' && TXT[lang]) ? lang : 'es'; return TXT[l]; }
  function num(x){ return Math.round(x || 0).toLocaleString('en-US'); }
  function fCorta(f){
    if (typeof fechaEnvio === 'function') return fechaEnvio(f);
    var d = new Date(f + 'T00:00:00'), loc = ({ es: 'es-MX', en: 'en-US', ko: 'ko-KR' })[(typeof lang !== 'undefined' && lang) || 'es'] || 'es-MX'; return isNaN(d) ? f : d.toLocaleDateString(loc, { day: '2-digit', month: 'short' });
  }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // items: [{ fecha: 'AAAA-MM-DD', pend: número, mods: ['SM-...'] }] — TODO el plan, sin filtrar
  function calcular(items){
    var g = {}, todosMods = {}; total = { pzs: 0, mods: 0 };
    (items || []).forEach(function(it){
      if (!(it.pend > 0)) return;
      (it.mods || []).forEach(function(m){ if (m) todosMods[m] = 1; });
      total.pzs += it.pend;
      if (!it.fecha) return;
      var x = g[it.fecha] || (g[it.fecha] = { f: it.fecha, pzs: 0, m: {} });
      x.pzs += it.pend; (it.mods || []).forEach(function(m){ if (m) x.m[m] = 1; });
    });
    total.mods = Object.keys(todosMods).length;
    grupos = Object.keys(g).sort().map(function(k){ return { f: k, pzs: g[k].pzs, mods: Object.keys(g[k].m).length }; });
    if (grupos.length < 2) { activo = null; return activo; }
    if (sel === 'all') { activo = null; return activo; }
    var ok = grupos.some(function(x){ return x.f === sel; });
    activo = ok ? sel : grupos[0].f;   // guardado no existe ya (envío completado) → el más próximo
    return activo;
  }
  function pasa(fecha){ return !activo || fecha === activo; }
  function html(){
    if (grupos.length < 2) return '';
    var t = L();
    var b = function(v, txt, on){ return '<button type="button" class="envchip' + (on ? ' on' : '') + '" onclick="PisoEnvio.set(\'' + v + '\')">' + txt + '</button>'; };
    var h = '<span class="envlbl">🚚 ' + t.env + ':</span>' + b('all', t.todos + ' · ' + num(total.pzs) + ' ' + t.pzs, !activo);
    grupos.forEach(function(x){
      h += b(x.f, '<b>' + esc(fCorta(x.f)) + '</b> · ' + x.mods + ' ' + (x.mods === 1 ? t.mod : t.mods) + ' · ' + num(x.pzs) + ' ' + t.pzs, activo === x.f);
    });
    return h;
  }
  function set(v){
    sel = v; try { localStorage.setItem(KEY, v); } catch (e) {}
    if (typeof window.pintar === 'function') window.pintar();
  }
  window.PisoEnvio = { calcular: calcular, pasa: pasa, html: html, set: set, activo: function(){ return activo; } };

  var st = document.createElement('style');
  st.textContent = '#envBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:2px 0 10px}#envBar:empty{display:none}' +
    '.envlbl{font-size:15px;font-weight:700;color:var(--text2)}' +
    '.envchip{background:var(--card);border:1px solid var(--border);color:var(--text);border-radius:999px;padding:6px 14px;font-size:15px;cursor:pointer}' +
    '.envchip.on{background:rgba(77,166,255,.18);border-color:var(--accent);color:var(--accent);font-weight:800}';
  document.head.appendChild(st);
})();
