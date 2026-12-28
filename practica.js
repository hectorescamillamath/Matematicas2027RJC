'use strict';
/* =========================================================================
   PRÁCTICA: motor de los juegos. Usa generadores.js, contenido.js y app.js.
   Para agregar un tema: crea su generador, añádelo a MODES (con imagen) y
   agrega preguntas con ese tema en BANCO (contenido.js). El modo mezclado lo
   incluye automáticamente.
   ========================================================================= */
const im = (c, t) => `<svg viewBox="0 0 240 130" aria-hidden="true"><rect width="240" height="130" fill="#E6F0FF"/>${c}</svg>`;
const tt = (x, y, s, t, c = '#0B2A5B', a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${t}</text>`;
const AZ = '#1D5FD1', NV = '#0B2A5B', CL = '#9CC3FF';
const pastel = (cx, cy, r, n, d) => { let o = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${NV}" stroke-width="2.5"/>`; const P = k => [cx + r * Math.sin(2 * Math.PI * k / d), cy - r * Math.cos(2 * Math.PI * k / d)].map(v => v.toFixed(1)).join(' ');
  for (let k = 0; k < d; k++) o += `<path d="M${cx} ${cy}L${P(k)}A${r} ${r} 0 0 1 ${P(k + 1)}Z" fill="${k < n ? AZ : '#fff'}" stroke="${NV}" stroke-width="2"/>`; return o; };
const IMG = {
  arit: im(tt(120, 58, 34, '7 × 8 = 56') + tt(66, 104, 26, '√49 = 7', AZ) + tt(180, 104, 26, '2⁵ = 32', AZ)),
  frac: im(pastel(40, 46, 30, 1, 2) + tt(81, 55, 26, '+') + pastel(120, 46, 30, 1, 4) + tt(161, 55, 26, '=') + pastel(200, 46, 30, 3, 4) + tt(120, 114, 22, '1/2 + 1/4 = 3/4', AZ)),
  lin: im(tt(120, 58, 36, '3x + 5 = 20') + tt(120, 104, 30, 'x = 5', AZ)),
  quad: im(`<path d="M20 86H220M58 14V122" stroke="${CL}" stroke-width="2"/><path d="M66 14Q120 172 174 14" fill="none" stroke="${AZ}" stroke-width="4"/><circle cx="96" cy="86" r="0"/>` + `<circle cx="99.5" cy="86" r="5" fill="${NV}"/><circle cx="140.5" cy="86" r="5" fill="${NV}"/>` + `<rect x="30" y="100" width="180" height="26" fill="#E6F0FF"/>` + tt(120, 121, 21, 'x² − 5x + 6 = 0')),
  pit: im(`<g transform="translate(17 9) scale(.9)"><path d="M92 82H140V46Z" fill="#fff" stroke="${NV}" stroke-width="3" stroke-linejoin="round"/><rect x="92" y="82" width="48" height="44" fill="${CL}" stroke="${NV}" stroke-width="2"/><rect x="140" y="46" width="36" height="36" fill="${CL}" stroke="${NV}" stroke-width="2"/><path d="M92 82L140 46L104 -2L56 34Z" fill="${AZ}" stroke="${NV}" stroke-width="2"/>` + tt(116, 111, 17, 'a²') + tt(158, 70, 17, 'b²') + tt(98, 46, 19, 'c²', '#fff') + '</g>'),
  raz: im(`<path d="M34 108H196V26Z" fill="#fff" stroke="${NV}" stroke-width="3" stroke-linejoin="round"/><path d="M182 108V94H196" fill="none" stroke="${NV}" stroke-width="2"/><path d="M76 108A42 42 0 0 0 71.500 89" fill="none" stroke="${AZ}" stroke-width="4"/>` + tt(92, 101, 18, 'A', AZ) + tt(212, 74, 18, 'a') + tt(118, 126, 18, 'b') + tt(104, 58, 18, 'c') + tt(56, 34, 19, 'sen A = a/c', AZ)),
  gen: im(`<path d="M40 104H206L92 26Z" fill="#fff" stroke="${NV}" stroke-width="3" stroke-linejoin="round"/>` + tt(28, 112, 18, 'A', AZ) + tt(219, 112, 18, 'B', AZ) + tt(92, 19, 18, 'C', AZ) + tt(162, 60, 18, 'a') + tt(54, 64, 18, 'b') + tt(122, 123, 18, 'c')),
  teq: im(`<circle cx="70" cy="65" r="48" fill="#fff" stroke="${NV}" stroke-width="3"/><path d="M12 65H128M70 8V122" stroke="${CL}" stroke-width="2"/><path d="M28.400 41H111.600" stroke="${CL}" stroke-width="2" stroke-dasharray="4 4"/><path d="M70 65L111.600 41M70 65L28.400 41" stroke="${AZ}" stroke-width="4"/><circle cx="111.600" cy="41" r="5" fill="${NV}"/><circle cx="28.400" cy="41" r="5" fill="${NV}"/>` + tt(181, 58, 20, 'sen x = ½') + tt(181, 88, 18, '30° y 150°', AZ)),
  mix: im([[20, 18, '3x + 5', -6], [128, 12, '1/2 + 1/4', 5], [14, 72, 'sen 30°', 4], [126, 70, 'a² + b²', -5]].map(([x, y, t, r]) => `<g transform="rotate(${r} ${x + 48} ${y + 22})"><rect x="${x}" y="${y}" width="98" height="44" rx="8" fill="#fff" stroke="${NV}" stroke-width="2.5"/>${tt(x + 49, y + 29, 19, t, AZ)}</g>`).join('')),
  mill: im([['32 000', AZ, '#fff'], ['16 000', '#fff', NV], ['8000', '#fff', NV], ['4000', '#fff', NV]].map(([t, f, c], i) => `<rect x="${64 - i * 10}" y="${10 + i * 29}" width="${112 + i * 20}" height="24" rx="12" fill="${f}" stroke="${NV}" stroke-width="2"/>${tt(120, 27 + i * 29, 16, t, c)}`).join(''))
};

const MODES = [
  { id: 'arit', t: 'Aritmética', d: 'Contrarreloj: operaciones, potencias y raíces', g: gArit },
  { id: 'frac', t: 'Operaciones entre fracciones', d: 'Suma, resta, multiplicación y división', g: gFrac },
  { id: 'lin', t: 'Ecuaciones de primer grado', d: 'Una incógnita (no siempre x)', g: gLin },
  { id: 'quad', t: 'Ecuaciones de segundo grado', d: 'Factorización y fórmula general', g: gQuad },
  { id: 'pit', t: 'Teorema de Pitágoras', d: 'Lados de triángulos rectángulos', g: gPyth },
  { id: 'raz', t: 'Razones trigonométricas', d: 'Lados y ángulos con sen, cos y tan', g: gTrigR },
  { id: 'gen', t: 'Teoremas del seno y del coseno', d: 'Triángulos que no son rectángulos', g: gTri },
  { id: 'teq', t: 'Ecuaciones trigonométricas', d: 'Todas las soluciones entre 0° y 360°', g: gTrigEq },
  { id: 'mix', t: 'Preguntas mezcladas', d: 'Todos los temas, de lo más fácil a lo más difícil' },
  { id: 'mill', t: '¿Quién quiere ser millonario?', d: 'Diez preguntas con comodines' }
];
const TEMAS = MODES.filter(m => m.g), nomTema = id => (MODES.find(m => m.id === id) || { t: 'Cultura matemática' }).t;
const G = {};
const lvlOf = c => Math.min(5, 1 + Math.floor(c / (G.m && G.m.id === 'arit' ? 3 : 4))); // sube cada 4 aciertos (3 en aritmética)
const nivelAhora = () => G.mix ? G.mix.nivel : lvlOf(G.c);

function initPractica() {
  $('#math-menu').innerHTML = MODES.map(m => `<button class="modo" data-mode="${m.id}">${IMG[m.id]}<span><b>${m.t}</b><small>${m.d}</small></span></button>`).join('');
  $('#math-menu').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) mathStart(b.dataset.mode); });
  const g = $('#math-game');
  g.addEventListener('submit', e => { e.preventDefault(); mathCheck(); });
  g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) onGameClick(b); });
  window.addEventListener('pagehide', () => logGame());
  logNote(); flushLogs();
}

/* ---------- Registro para el docente ---------- */
const PEND = 'aula27_pend_juegos';
function sendLog(p) {
  if (!CONFIG.API_URL || demo) return;
  fetch(CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p), keepalive: true })
    .then(r => r.json())
    .catch(() => { try { const q = JSON.parse(localStorage.getItem(PEND) || '[]'); q.push(p); localStorage.setItem(PEND, JSON.stringify(q.slice(-30))); } catch { } }); // sin conexión: se reintenta al abrir la página
}
function flushLogs() { try { const q = JSON.parse(localStorage.getItem(PEND) || '[]'); localStorage.removeItem(PEND); q.forEach(sendLog); } catch { } }
function logNote() { $('#log-note').textContent = !session ? 'Ingresa en Inicio con tu clave para que tus resultados queden registrados.' : session.rol === 'estudiante' ? 'Tus resultados se guardan y aparecen en Desempeño.' : 'Con la clave del acudiente puedes probar los ejercicios, pero no se registran.'; }
function resumenFallos() { return Object.entries(G.fallos || {}).map(([k, n]) => `${nomTema(k)}: ${n}`).join(', '); }
function logGame() {
  if (!G.m || G.logged || !session || session.rol !== 'estudiante') return;
  const mill = G.m.id === 'mill', M = G.M || {};
  const ac = mill ? M.i : G.c, it = mill ? M.i + (M.msg === 'Respuesta incorrecta' ? 1 : 0) : G.n;
  if (!it) return;
  G.logged = true;
  const cfg = mill ? (M.st === 'end' ? `${M.msg}: ${M.won} puntos` : `Abandonó en la pregunta ${M.i + 1}`)
    : G.mix ? `Desde el nivel ${G.mix.desde}${resumenFallos() ? '. Fallos: ' + resumenFallos() : ''}` : G.dur ? DURS.find(d => d[0] === G.dur)[1] : '';
  sendLog({ action: 'juego', ts: Date.now(), curso: session.curso, clave: session.clave, modo: G.m.t, config: cfg, aciertos: ac, intentos: it,
    nivel: mill ? 0 : nivelAhora(), racha: mill ? 0 : G.best, segundos: Math.min(G.dur || 1e9, Math.round((Date.now() - G.t0) / 1000)) });
}

/* ---------- Inicio de cada modo ---------- */
const DURS = [[30, '30 s'], [60, '1 min'], [120, '2 min'], [300, '5 min']];
const rec = d => { try { return +localStorage.getItem('aula27_rec_' + d) || 0; } catch { return 0; } };
const volver = '<button class="enlace" data-mact="menu">← Todos los modos</button>';
function mathMenu() { logGame(); G.m = null; logNote(); clearInterval(G.timer); clearTimeout(G.nt); $('#math-game').hidden = true; $('#practica-intro').hidden = $('#math-menu').hidden = false; }
function reiniciar(id, extra) { logGame(); clearInterval(G.timer); clearTimeout(G.nt); Object.assign(G, { m: MODES.find(m => m.id === id), c: 0, n: 0, streak: 0, best: 0, retry: false, dur: 0, logged: false, t0: Date.now(), mix: null, fallos: {}, porTema: {}, ultimo: '' }, extra); }
function mathStart(id) {
  reiniciar(id);
  $('#practica-intro').hidden = $('#math-menu').hidden = true; $('#math-game').hidden = false; window.scrollTo(0, 0);
  if (id === 'mill') return millStart();
  if (id === 'arit') {
    $('#math-game').innerHTML = `${volver}<h3>Aritmética contrarreloj</h3>
      <p>Resuelve todas las operaciones que puedas: la dificultad sube con tus aciertos. Si fallas, revisa el procedimiento y escribe la respuesta correcta para continuar (el tiempo sigue corriendo).</p>
      <p><b>Elige la duración:</b></p><div class="opciones">${DURS.map(([s, l]) => `<button class="btn" data-dur="${s}">${l}<small>Récord: ${rec(s)}</small></button>`).join('')}</div>`;
    return;
  }
  if (id === 'mix') {
    $('#math-game').innerHTML = `${volver}<h3>Preguntas mezcladas</h3>
      <p>En cada nivel hay una pregunta de cada tema y dos conceptuales. Al completar un nivel pasas al siguiente, que es más difícil. Puedes terminar cuando quieras.</p>
      <p><b>¿Desde qué nivel quieres empezar?</b></p><div class="opciones">${['Muy fácil', 'Fácil', 'Intermedio', 'Difícil', 'Muy difícil'].map((t, i) => `<button class="btn" data-niv="${i + 1}">Nivel ${i + 1}<small>${t}</small></button>`).join('')}</div>`;
    return;
  }
  mathFrame(); mathNext();
}
function startArit(d) {
  reiniciar('arit', { dur: d }); mathFrame(); mathNext();
  G.endAt = Date.now() + d * 1000;
  G.timer = setInterval(() => {
    if ($('#viewer').open) { G.endAt += 250; return; }            // el reloj se detiene mientras ve un video
    const left = Math.max(0, Math.ceil((G.endAt - Date.now()) / 1000));
    $('#ctext').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; $('#cbar').style.width = (left / d * 100) + '%';
    if (left <= 0) mathEnd(true);
  }, 250);
}
function startMix(n) { reiniciar('mix', { mix: { nivel: n, desde: n, cola: [], hechas: 0, total: 0 } }); llenarNivel(); mathFrame(); mathNext(); }
const deBanco = ([tema, , q, o, e]) => ({ tema, q: `<b>${esc(q)}</b>`, op: barajar(o.map((t, i) => ({ t, ok: !i }))), pasos: [esc(e)] });
function llenarNivel() {
  const x = G.mix, conc = barajar(BANCO.filter(b => b[1] === x.nivel)).slice(0, 2).map(deBanco);
  x.cola = barajar([...TEMAS.map(m => ({ gen: m })), ...conc]); x.total = x.cola.length; x.hechas = 0;
}

/* ---------- Pregunta y comprobación ---------- */
// El marco (y el campo de texto) se crea una sola vez por partida: así el teclado del celular no se cierra entre preguntas
function mathFrame() {
  $('#math-game').innerHTML = `<div id="mhead" class="mhead"></div>
    ${G.dur ? '<div class="crono"><b id="ctext" role="timer"></b><div class="barra"><i id="cbar" style="width:100%"></i></div></div>' : ''}
    ${G.mix ? '<div class="barra"><i id="mixbar" style="width:0"></i></div>' : ''}
    <div id="mbody"></div>
    <form id="mform" class="respuesta"><input id="mans" autocomplete="off" aria-label="Respuesta"><button class="btn principal">Comprobar</button></form>
    <div id="mfb" aria-live="polite"></div><button class="btn" data-mact="end">Terminar y ver resumen</button>`;
}
function mathHead() {
  $('#mhead').innerHTML = `<button class="enlace" data-mact="menu">← Modos</button><b>${G.m.t}</b><span>Nivel ${nivelAhora()} de 5</span>${G.mix ? `<span>Pregunta ${Math.min(G.mix.hechas + 1, G.mix.total)} de ${G.mix.total}</span>` : ''}<span>Aciertos ${G.c}/${G.n}</span><span>Racha ${G.streak}</span>`;
  if (G.mix) $('#mixbar').style.width = G.mix.hechas / G.mix.total * 100 + '%';
}
function mathNext(banner = '') {
  if (G.mix) {
    const x = G.mix;
    if (!x.cola.length) {
      if (x.nivel === 5) return mathEnd(false, true);
      x.nivel++; llenarNivel(); banner += `<p class="aviso">¡Nivel ${x.nivel}! Las preguntas ahora son más difíciles.</p>`;
    }
    const s = x.cola.shift(); G.cur = s.gen ? { ...s.gen.g(x.nivel), tema: s.gen.id } : s;
  } else {
    let k = 0; do { G.cur = G.m.g(lvlOf(G.c)); } while (G.cur.q + G.cur.ans === G.ultimo && ++k < 8);
    G.ultimo = G.cur.q + G.cur.ans; G.cur.tema = G.m.id;
  }
  G.retry = false; const c = G.cur;
  $('#mbody').innerHTML = `${G.mix ? `<span class="chip">${nomTema(c.tema)}</span>` : ''}${c.svg || ''}<div class="enunciado">${c.q}</div>${c.op ? `<div class="alternativas">${c.op.map((o, i) => `<button class="btn" data-op="${i}">${'ABCD'[i]}. ${esc(o.t)}</button>`).join('')}</div>` : ''}`;
  $('#mform').hidden = !!c.op; $('#mfb').innerHTML = banner; mathHead();
  if (!c.op) { const inp = $('#mans'); inp.value = ''; inp.placeholder = c.ph; inp.focus({ preventScroll: true }); }
}
// Interpreta números, decimales con coma o punto y fracciones a/b
function parseNums(s, multi) {
  s = s.replace(/−/g, '-').replace(/\s*\/\s*/g, '/');
  if (!multi) s = s.trim().replace(/,/g, '.'); else s = s.replace(/(\d),(\d)/g, '$1.$2').replace(/[;,]/g, ' ');
  return (s.match(/-?\d+(?:\.\d+)?(?:\/-?\d+(?:\.\d+)?)?/g) || []).map(t => { const [n, d] = t.split('/').map(Number); return d === undefined ? n : n / d; });
}
function solucionHTML(c, titulo) { // procedimiento correcto + video de apoyo
  let v = Rec.videos.filter(x => x.tema === c.tema);
  if (c.vid && v.some(x => c.vid.test(x.titulo))) v = v.filter(x => c.vid.test(x.titulo)); // los más parecidos al ejercicio
  return `<div class="solucion"><b>${titulo}</b><ol>${c.pasos.map(p => `<li>${p}</li>`).join('')}</ol>
    ${v.length ? `<p>Videos para repasar:</p><ul class="repaso">${v.slice(0, 3).map(x => `<li><button type="button" class="enlace" data-vid="${esc(x.yt)}" data-title="${esc(x.titulo)}">▶ ${esc(x.titulo)}</button></li>`).join('')}</ul>` : c.tema === 'cult' ? '' : '<p class="suave">El video de este tema está en preparación.</p>'}</div>`;
}
function anotar(ok) {
  const t = G.cur.tema, p = G.porTema[t] = G.porTema[t] || [0, 0]; G.n++; p[1]++;
  if (G.mix) G.mix.hechas++;
  if (ok) { G.c++; p[0]++; G.streak++; G.best = Math.max(G.best, G.streak); } else { G.streak = 0; G.fallos[t] = (G.fallos[t] || 0) + 1; }
}
function mathCheck() {
  const c = G.cur, inp = $('#mans'); if (!c || c.op) return;
  const u = parseNums(inp.value, c.multi); if (!u.length) return;
  const ex = [...new Set(c.ans)].sort((x, y) => x - y), us = [...new Set(u)].sort((x, y) => x - y);
  const ok = us.length === ex.length && ex.every((v, i) => Math.abs(v - us[i]) <= (c.tol || 0) + 1e-9);
  if (ok && c.frac) { // el valor es correcto: revisa que esté simplificado
    const m = inp.value.replace(/−/g, '-').match(/(-?\d+)\s*\/\s*(-?\d+)/);
    if (m && (mcd(+m[1], +m[2]) > 1 || Math.abs(+m[2]) === 1)) { aviso('Tu resultado es equivalente, pero todavía se puede simplificar.'); inp.select(); return; }
  }
  if (G.retry) { // corrección obligatoria: no cuenta como acierto, pero permite avanzar
    if (ok) mathNext('<p class="bien">Bien corregido. Sigamos con otra.</p>');
    else { aviso('Todavía no coincide. Revisa el procedimiento y escribe la respuesta para continuar.'); inp.select(); }
    return;
  }
  const antes = nivelAhora(); anotar(ok);
  if (ok) mathNext(`<p class="bien">✓ ¡Correcto!${!G.mix && nivelAhora() > antes ? ` ¡Subiste al nivel ${nivelAhora()}!` : ''}</p>`);
  else {
    G.retry = true; mathHead();
    const r = c.frac ? fr(c.frac) : ex.map(fmt).join('; ') + (c.unit || '');
    $('#mfb').innerHTML = `<p class="mal" id="mavi">No es correcto. La respuesta es <b>${r}</b>. Mira cómo se resuelve y escríbela para continuar.</p>${solucionHTML(c, 'Solución paso a paso')}`;
    inp.value = ''; inp.focus({ preventScroll: true });
  }
}
function aviso(t) { let p = $('#mavi'); if (!p) { $('#mfb').insertAdjacentHTML('afterbegin', '<p class="mal" id="mavi"></p>'); p = $('#mavi'); } p.textContent = t; }
function elegir(i) { // preguntas de opción múltiple del modo mezclado
  const c = G.cur, ok = c.op[i].ok; if (G.retry) return;
  G.retry = true; anotar(ok); mathHead();
  $$('#mbody [data-op]').forEach((b, k) => { b.disabled = true; if (c.op[k].ok) b.classList.add('ok'); else if (k === i) b.classList.add('no'); });
  $('#mfb').innerHTML = `${ok ? '<p class="bien">✓ ¡Correcto!</p>' : '<p class="mal">No es correcto.</p>'}${solucionHTML(c, '¿Por qué?')}<button class="btn principal" data-mact="sig">Siguiente</button> `;
  $('[data-mact=sig]').focus({ preventScroll: true });
}
function mathEnd(timeUp, completo) {
  clearInterval(G.timer); logGame();
  const pct = G.n ? Math.round(G.c / G.n * 100) : 0; let extra = completo ? '<p class="aviso">¡Recorriste todos los niveles!</p>' : '';
  if (G.dur && G.c > rec(G.dur)) { try { localStorage.setItem('aula27_rec_' + G.dur, G.c); } catch { } extra = '<p class="aviso">¡Nuevo récord!</p>'; }
  const temas = Object.entries(G.porTema);
  $('#math-game').innerHTML = `<h3>${timeUp ? '¡Se acabó el tiempo!' : 'Resumen'}: ${G.m.t}${G.dur ? ' (' + DURS.find(d => d[0] === G.dur)[1] + ')' : ''}</h3>${extra}
    <p>Aciertos: <b>${G.c}</b> de ${G.n} (${pct}%) · Nivel alcanzado: <b>${nivelAhora()}</b> · Mejor racha: <b>${G.best}</b></p>
    ${G.mix && temas.length ? `<table class="tabla"><thead><tr><th>Tema</th><th>Aciertos</th><th></th></tr></thead><tbody>${temas.sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [a, n]]) => `<tr><td>${nomTema(t)}</td><td>${a} de ${n}</td><td>${a < n && t !== 'cult' ? `<button class="enlace" data-ir="${t}">Practicar</button>` : ''}</td></tr>`).join('')}</tbody></table>` : ''}
    <p class="acciones"><button class="btn principal" data-mact="again">Jugar de nuevo</button> <button class="btn" data-mact="menu">Cambiar de modo</button></p>`;
}

/* ---------- Millonario ---------- */
const PRIZES = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000]; // punto seguro en la pregunta 5
function millStart() { // dos preguntas al azar de cada nivel, en orden de dificultad
  const qs = [1, 2, 3, 4, 5].flatMap(n => barajar(BANCO.filter(b => b[1] === n)).slice(0, 2)).map(deBanco);
  G.M = { i: 0, hid: [], f50: true, call: true, st: 'ask', tip: '', qs }; millRender();
}
function millRender() {
  const M = G.M, q = M.qs[M.i], el = $('#math-game'), pts = n => n.toLocaleString('es-CO');
  if (M.st === 'end') { logGame(); el.innerHTML = `<h3>${M.msg}</h3><p>Te llevas <b>${pts(M.won)} puntos</b>.</p><p class="acciones"><button class="btn principal" data-mact="again">Jugar de nuevo</button> <button class="btn" data-mact="menu">Cambiar de modo</button></p>`; return; }
  const fb = M.st === 'fb', ok = fb && q.op[M.sel].ok;
  el.innerHTML = `<div class="mhead"><button class="enlace" data-mact="menu">← Modos</button><b>Pregunta ${M.i + 1} de ${M.qs.length}</b><span>En juego: ${pts(PRIZES[M.i])} puntos</span></div>
    <div class="acciones"><button class="btn" data-mact="f50" ${M.f50 && !fb ? '' : 'disabled'}>50:50</button> <button class="btn" data-mact="call" ${M.call && !fb ? '' : 'disabled'}>Llamar a un amigo</button> <button class="btn" data-mact="retire" ${fb ? 'disabled' : ''}>Retirarme</button></div>
    <div class="enunciado">${q.q}</div>
    <div class="alternativas">${q.op.map((o, k) => { const h = M.hid.includes(k); return `<button class="btn ${fb && o.ok ? 'ok' : fb && k === M.sel ? 'no' : ''}" data-mo="${k}" ${h || fb ? 'disabled' : ''}>${'ABCD'[k]}. ${h ? '—' : esc(o.t)}</button>`; }).join('')}</div>
    <p>${esc(M.tip)}</p>${fb ? `<p class="${ok ? 'bien' : 'mal'}">${ok ? '✓ ¡Correcto!' : 'No es correcto.'}</p>${solucionHTML(q, '¿Por qué?')}<button class="btn principal" data-mact="mnext">Continuar</button>` : ''}`;
}
function onGameClick(b) {
  const a = b.dataset.mact, M = G.M;
  if (b.dataset.vid) verVideo(b.dataset.title, b.dataset.vid);
  else if (b.dataset.ir) mathStart(b.dataset.ir);
  else if (b.dataset.niv) startMix(+b.dataset.niv);
  else if (b.dataset.dur) startArit(+b.dataset.dur);
  else if (b.dataset.op !== undefined) elegir(+b.dataset.op);
  else if (a === 'sig') mathNext();
  else if (a === 'menu') mathMenu();
  else if (a === 'again') mathStart(G.m.id);
  else if (a === 'end') mathEnd();
  else if (b.dataset.mo !== undefined) { M.sel = +b.dataset.mo; M.st = 'fb'; millRender(); $('[data-mact=mnext]').focus({ preventScroll: true }); }
  else if (a === 'mnext') {
    if (!M.qs[M.i].op[M.sel].ok) Object.assign(M, { st: 'end', msg: 'Respuesta incorrecta', won: M.i >= 5 ? PRIZES[4] : 0 });
    else if (++M.i === M.qs.length) Object.assign(M, { st: 'end', msg: '¡Completaste el reto!', won: PRIZES[9] });
    else Object.assign(M, { st: 'ask', hid: [], tip: '' });
    millRender();
  } else if (a === 'retire') { Object.assign(M, { st: 'end', msg: 'Decidiste retirarte', won: M.i ? PRIZES[M.i - 1] : 0 }); millRender(); }
  else if (a === 'f50') { const q = M.qs[M.i]; M.hid = barajar(q.op.map((o, k) => k).filter(k => !q.op[k].ok)).slice(0, 2); M.f50 = false; millRender(); }
  else if (a === 'call') {
    const q = M.qs[M.i], vis = q.op.map((o, k) => k).filter(k => !M.hid.includes(k)), right = q.op.findIndex(o => o.ok);
    const k = Math.random() < .75 ? right : pick(vis.filter(x => x !== right));
    M.tip = `Tu amigo dice: "Yo creo que es la ${'ABCD'[k]}${Math.random() < .5 ? ', pero no estoy seguro' : ''}".`; M.call = false; millRender();
  }
}
