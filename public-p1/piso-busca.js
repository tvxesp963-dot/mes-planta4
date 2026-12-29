// piso-busca.js v2026.12.29-r1 — Buscador por número de parte, modelo u orden para las pantallas de piso y Órdenes Bundle P3.
// Solo es vista: no lee nada de Firebase, no guarda nada y no cambia el plan. Busca en lo que la pantalla ya tiene cargado.
// La barra vive FUERA de #app para que no se pierda lo que se está escribiendo cuando la pantalla se repinta.
// Se quita sola a los 5 minutos sin uso, para que una TV no se quede filtrada.
(function(){
  var TXT = {
    es: { ph: '🔎 Buscar código o modelo…', phO: '🔎 Buscar código, modelo u orden…', sel: '— Elegir código —', x: '✕ Ver todo', no: 'No hay nada con "{q}" en el plan publicado.', en: 'Está en', noO: 'No hay órdenes con "{q}" en esta vista.', ver: 'Ver {n} en Todas' },
    en: { ph: '🔎 Search code or model…', phO: '🔎 Search code, model or order…', sel: '— Choose code —', x: '✕ Show all', no: 'Nothing with "{q}" in the published plan.', en: 'Found on', noO: 'No orders with "{q}" in this view.', ver: 'See {n} in All' },
    ko: { ph: '🔎 품번 또는 모델 검색…', phO: '🔎 품번, 모델 또는 작업지시 검색…', sel: '— 코드 선택 —', x: '✕ 전체 보기', no: '게시된 계획에 "{q}" 항목이 없습니다.', en: '위치', noO: '이 화면에 "{q}" 작업지시가 없습니다.', ver: '전체에서 {n}건 보기' }
  };
  var q = '', cb = null, conOrden = false, firma = '', tDeb = null, tFin = null, MIN5 = 5 * 60 * 1000;
  function T(){ return TXT[(typeof lang !== 'undefined' && TXT[lang]) ? lang : 'es']; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function up(s){ return String(s == null ? '' : s).trim().toUpperCase(); }
  function el(id){ return document.getElementById(id); }
  function reloj(){ clearTimeout(tFin); if (q) tFin = setTimeout(function(){ poner(''); }, MIN5); }
  function poner(v){
    clearTimeout(tDeb);
    var nv = up(String(v || '').split('|')[0]);   // si se escanea el QR de un pallet (PARTE|DESC|…) se toma solo la parte
    var i = el('busTxt'); if (i && document.activeElement !== i) i.value = nv;
    if (nv === q) { botones(); return; }
    q = nv; botones(); reloj(); if (cb) cb(q);
  }
  function botones(){
    var x = el('busX'), s = el('busSel'); if (!x) return;
    x.style.display = q ? '' : 'none';
    if (s && document.activeElement !== s) { s.value = q; if (s.selectedIndex < 0) s.value = ''; }
  }
  function crear(){
    var b = document.createElement('div'); b.id = 'busBar'; b.style.display = 'none';
    b.innerHTML = '<input id="busTxt" type="text" autocomplete="off" spellcheck="false"><select id="busSel"></select><button type="button" id="busX" style="display:none"></button>';
    var ref = el('envBar') || el('app'); ref.parentNode.insertBefore(b, ref);
    el('busTxt').oninput = function(){ var v = this.value; clearTimeout(tDeb); tDeb = setTimeout(function(){ poner(v); }, 200); };
    el('busTxt').onkeydown = function(e){ if (e.key === 'Enter') poner(this.value); if (e.key === 'Escape') { this.value = ''; poner(''); } };
    el('busSel').onchange = function(){ var v = this.value; this.blur(); el('busTxt').value = v; poner(v); };
    el('busX').onclick = function(){ el('busTxt').value = ''; poner(''); };
    ['pointerdown', 'keydown', 'wheel'].forEach(function(ev){ document.addEventListener(ev, function(){ if (q) reloj(); }, { passive: true }); });
  }
  // items: [{c:'GH69-…', t:'descripción o modelo'}] — códigos que hay en el plan, para la lista
  function lista(items){
    var b = el('busBar'); if (!b) return; b.style.display = '';
    var g = {}; (items || []).forEach(function(i){ var c = up(i.c); if (!/[A-Z0-9]/.test(c)) return; var o = g[c] = g[c] || []; var x = String(i.t || '').trim(); if (x && o.indexOf(x) < 0) o.push(x); });
    var ks = Object.keys(g).sort(), tx = T();
    var f = JSON.stringify([tx.sel, ks.map(function(k){ return k + g[k].join('/'); })]);
    el('busTxt').placeholder = conOrden ? tx.phO : tx.ph; el('busX').textContent = tx.x;
    if (f !== firma && document.activeElement !== el('busSel')) {
      firma = f;
      el('busSel').innerHTML = '<option value="">' + esc(tx.sel) + '</option>' + ks.map(function(k){ return '<option value="' + esc(k) + '">' + esc(k + (g[k].length ? ' · ' + g[k].slice(0, 2).join(' / ') + (g[k].length > 2 ? ' +' + (g[k].length - 2) : '') : '')) + '</option>'; }).join('');
    }
    botones();
  }
  function hay(arr){ return !q || arr.some(function(x){ return up(x).indexOf(q) >= 0; }); }
  // Componentes que coinciden (solo si el código del renglón no es el buscado): para decir por qué salió ese renglón
  function porque(comps){ if (!q) return ''; var v = {}; return comps.filter(function(c){ var k = up(c.pn) + '|' + c.k; if (up(c.pn).indexOf(q) < 0 || v[k]) return false; v[k] = 1; return true; }).map(function(c){ return '<div class="busPq">🔎 ' + esc(c.k) + ': ' + esc(c.pn) + '</div>'; }).join(''); }
  window.PisoBusca = {
    iniciar: function(f, orden){ cb = f; conOrden = !!orden; if (!el('busBar')) crear(); },
    lista: lista, hay: hay, porque: porque,
    q: function(){ return q; }, txt: function(k){ return T()[k].replace('{q}', q); },
    limpiar: function(){ clearTimeout(tDeb); clearTimeout(tFin); q = ''; if (el('busTxt')) el('busTxt').value = ''; botones(); },   // sin avisar a la pantalla
    ocultar: function(){ this.limpiar(); if (el('busBar')) el('busBar').style.display = 'none'; }
  };
  var st = document.createElement('style');
  st.textContent = '#busBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 10px}' +
    '#busBar input,#busBar select{background:#0d1220;color:#e8edf5;border:1px solid var(--accent,#4da6ff);border-radius:8px;padding:9px 12px;font:600 16px system-ui,sans-serif;min-width:0}' +
    '#busBar input{flex:0 1 340px}#busBar select{flex:0 1 340px;border-color:var(--border,#1f2a3d);cursor:pointer}' +
    '#busBar button{background:rgba(77,166,255,.18);border:1px solid var(--accent,#4da6ff);color:var(--accent,#4da6ff);border-radius:8px;padding:9px 14px;font:800 15px system-ui,sans-serif;cursor:pointer}' +
    '.busPq{display:inline-block;margin-top:4px;margin-right:4px;background:rgba(77,166,255,.18);color:var(--accent,#4da6ff);border-radius:6px;padding:1px 8px;font-size:13px;font-weight:800}' +
    '@media (max-width:700px){#busBar input,#busBar select{flex:1 1 100%}}@media print{#busBar{display:none!important}}';
  document.head.appendChild(st);
})();
