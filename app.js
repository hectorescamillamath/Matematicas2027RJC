'use strict';
/* =========================================================================
   UTILIDADES Y API
   ========================================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const guardado = { leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poner(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
let session = guardado.leer('aula27_session');
const demo = new URLSearchParams(location.search).has('demo'); // ?demo: muestra un estudiante ficticio

async function api(body) { // todo va por POST para que el documento no quede en direcciones ni historiales
  const r = await fetch(CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('red');
  return r.json();
}
const SIN_RED = 'No pudimos conectar con el servidor. Revisa tu internet e inténtalo de nuevo.';

/* =========================================================================
   NAVEGACIÓN (la sección queda en la dirección: #notas, #recursos/talleres…)
   ========================================================================= */
function showTab(name, sub) {
  $$('.tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
  $$('[role=tabpanel]').forEach(p => { p.hidden = p.id !== 'tab-' + name; });
  if (name === 'autoeval' && !chat.started) chatStart();
  if (name !== 'practica') mathMenu(); // cierra y registra la partida en curso
  if (name === 'recursos') showSub(sub || 'guias');
  if (name === 'libro') Rec.abrirLibro();
  if (name !== 'recursos' || sub !== 'videos') $('#player').removeAttribute('src'); // detiene el video al salir
  history.replaceState(null, '', location.pathname + location.search + '#' + name + (sub ? '/' + sub : ''));
}
function showSub(s) {
  for (const k of ['guias', 'talleres', 'tarjetas', 'videos']) $('#sub-' + k).hidden = k !== s;
  $$('[data-sub]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sub === s)));
  if (s === 'videos') Rec.verPrimero();
}

/* =========================================================================
   INGRESO Y NOTAS
   ========================================================================= */
const DEMO = { nombre: 'Estudiante de ejemplo', curso: '1001', documento: '0000', observaciones: 'Estas notas son ficticias.', definitiva: '3,9', periodos: [
  { nombre: 'Periodo 1', nota: '4,1', avance: 100, observaciones: '', actividades: [['Talleres', '15%', '4,5'], ['Examen parcial 1', '30%', '3,8'], ['Examen parcial 2', '30%', '4,0'], ['Apuntes, tareas y consultas', '15%', '4,2'], ['Autoevaluación', '5%', '4,8'], ['Coevaluación', '5%', '4,5']] },
  { nombre: 'Periodo 2', nota: '3,7', avance: 45, observaciones: '', actividades: [['Talleres', '15%', '4,0'], ['Examen parcial 1', '30%', '3,5'], ['Examen parcial 2', '30%', ''], ['Apuntes, tareas y consultas', '15%', ''], ['Autoevaluación', '5%', ''], ['Coevaluación', '5%', '']] },
  { nombre: 'Periodo 3', nota: '', avance: 0, observaciones: '', actividades: [['Talleres', '15%', ''], ['Examen parcial 1', '30%', ''], ['Examen parcial 2', '30%', ''], ['Apuntes, tareas y consultas', '15%', ''], ['Autoevaluación', '5%', ''], ['Coevaluación', '5%', '']] }
].map(p => ({ ...p, actividades: p.actividades.map(([nombre, peso, valor]) => ({ nombre, peso, valor })) })) };

async function entrar(e) {
  e.preventDefault();
  const btn = $('#login-btn'), err = $('#login-error'); err.textContent = '';
  if (!CONFIG.API_URL) { err.textContent = 'La consulta de notas aún no está disponible.'; return; }
  btn.disabled = true; btn.textContent = 'Consultando…';
  const clave = $('#clave').value.trim();
  try {
    const d = await api({ action: 'login', curso: $('#curso').value, documento: $('#documento').value, clave });
    if (!d.ok) { err.textContent = d.error; return; }
    session = { ...d.estudiante, clave }; guardado.poner('aula27_session', session); abiertos = null; renderSession(); showTab('notas');
  } catch { err.textContent = SIN_RED; } finally { btn.disabled = false; btn.textContent = 'Consultar'; }
}
function salir() {
  mathMenu(); guardado.poner('aula27_session', null); session = null; chat.started = false; $('#login-form').reset(); renderSession(); showTab('inicio');
}
async function refreshNotas() {
  if (!session || demo || !CONFIG.API_URL) return;
  const b = $('#refresh-notas'); if (b) { b.disabled = true; b.textContent = 'Actualizando…'; }
  let msg = '';
  try {
    const d = await api({ action: 'login', curso: session.curso, documento: session.documento, clave: session.clave });
    if (d.ok) { session = { ...d.estudiante, clave: session.clave }; guardado.poner('aula27_session', session); } else msg = d.error;
  } catch { msg = 'Sin conexión: estas son las últimas notas que se cargaron.'; }
  renderSession(); if (msg) $('#notas-msg').textContent = msg;
}
let abiertos = null; // periodos desplegados
function renderSession() {
  const s = session;
  $('#login-box').hidden = !!s; $('#session-chip').hidden = $('#dashboard').hidden = !s; logNote();
  if (!s) { $('#notas-out').innerHTML = '<div class="card"><p>Ingresa con tu curso y documento para ver tus notas.</p><button class="btn principal" data-ir-tab="inicio">Ingresar</button></div>'; return; }
  $('#session-name').textContent = s.nombre;
  const todas = s.periodos.flatMap(p => p.actividades), pub = todas.filter(a => a.valor !== '').length;
  $('#dashboard').innerHTML = `<div class="card"><h2>Hola, ${esc(s.nombre.split(' ')[0])}</h2><p>Curso ${esc(s.curso)} · ${pub} de ${todas.length} calificaciones publicadas</p>
    <p class="acciones">${[['notas', 'Ver mis notas'], ['practica', 'Practicar'], ['autoeval', 'Autoevaluarme'], ['recursos', 'Ver recursos'], ['libro', 'Abrir el libro']].map(([t, l]) => `<button class="btn" data-ir-tab="${t}">${l}</button>`).join(' ')}</p></div>`;
  // Se despliega el último periodo con notas; los demás empiezan colapsados
  if (!abiertos) { const u = s.periodos.map(p => p.actividades.some(a => a.valor !== '')).lastIndexOf(true); abiertos = new Set([Math.max(0, u)]); }
  const completo = s.periodos.length && s.periodos.every(p => p.avance >= 100);
  $('#notas-out').innerHTML = `<div class="notas-cab"><div><h2>${esc(s.nombre)}</h2><p>Curso ${esc(s.curso)}</p></div>
      <div class="definitiva"><span>Definitiva 2027</span><b>${s.definitiva ? esc(s.definitiva) : '—'}</b><small>${!s.definitiva ? 'Aún sin notas' : completo ? 'Año completo' : 'Con las notas publicadas'}</small></div></div>
    ${s.periodos.map((p, i) => `<details class="periodo" data-i="${i}" ${abiertos.has(i) ? 'open' : ''}><summary><span>${esc(p.nombre)}</span><b>${p.nota ? esc(p.nota) : 'Sin notas'}</b></summary>
      <table class="tabla"><thead><tr><th>Actividad</th><th>Porcentaje</th><th>Calificación</th></tr></thead><tbody>
      ${p.actividades.map(a => `<tr><td>${esc(a.nombre)}</td><td>${esc(a.peso)}</td><td>${a.valor === '' ? '<span class="suave">Sin publicar</span>' : `<b>${esc(a.valor)}</b>`}</td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="2">Nota del ${esc(p.nombre.toLowerCase())}${p.nota && p.avance < 100 ? `<small>Calculada con el ${p.avance} % que ya está publicado</small>` : ''}</td><td><b>${p.nota ? esc(p.nota) : '—'}</b></td></tr></tfoot></table>
      ${p.observaciones ? `<p><b>Observaciones:</b> ${esc(p.observaciones)}</p>` : ''}</details>`).join('')}
    ${s.observaciones ? `<div class="card"><b>Observaciones:</b> ${esc(s.observaciones)}</div>` : ''}
    <details class="card ayuda"><summary>¿Cómo se calculan mis notas?</summary>
      <p>Cada calificación se multiplica por su porcentaje y se suman los resultados. Si faltan notas por publicar, el total se divide entre el porcentaje ya publicado, para que lo que falta no cuente como cero.</p>
      <p>Ejemplo: con 4,0 en Talleres (15 %) y 3,5 en un parcial (30 %), la nota es (4,0 × 0,15 + 3,5 × 0,30) ÷ 0,45 ≈ 3,7.</p>
      <p>La definitiva 2027 se obtiene de la misma forma con las notas de los periodos.</p></details>
    <p class="acciones"><button id="refresh-notas" class="btn">Actualizar notas</button> <span id="notas-msg" role="status"></span></p>`;
}

/* =========================================================================
   AUTOEVALUACIÓN (rúbrica en forma de conversación)
   ========================================================================= */
const chat = { started: false, ans: {}, periodo: 1 };
function say(who, html) { $('#chat-log').insertAdjacentHTML('beforeend', `<div class="burbuja ${who}">${html}</div>`); $('#chat-log').scrollTop = 1e6; }
function controls(html) { $('#chat-controls').innerHTML = html; }
function chatStart() {
  chat.ans = {}; $('#chat-log').innerHTML = '';
  if (!session) { say('bot', 'Para autoevaluarte primero debes ingresar con tu curso y documento.'); controls('<button class="btn principal" data-ir-tab="inicio">Ir a Inicio</button>'); return; }
  chat.started = true;
  say('bot', `¡Hola, <b>${esc(session.nombre.split(' ')[0])}</b>! Vamos a autoevaluar tu desempeño en ${DATA.rubrica.length} criterios. Elige la frase que mejor describe cómo has trabajado. Sé honesto: es para ayudarte a mejorar.<br><br>¿Qué periodo vas a autoevaluar?`);
  controls([1, 2, 3].map(p => `<button class="btn" data-per="${p}">Periodo ${p}</button>`).join(''));
}
function chatAsk(i) {
  const r = DATA.rubrica[i]; if (!r) return chatReflect();
  say('bot', `<b>Criterio ${i + 1} de ${DATA.rubrica.length}: ${esc(r[0])}</b><br>¿Cuál frase te describe mejor?`);
  // los descriptores se guardan de menor a mayor; se muestran de Superior a Muy bajo
  controls(DATA.niveles.map((n, k) => `<button class="btn ancho-total" data-lvl="${k}" data-i="${i}"><b>${n.n}.</b> ${esc(r[1][DATA.niveles.length - 1 - k])}</button>`).join(''));
}
function chatSuggest() { const v = Object.values(chat.ans).map(k => DATA.niveles[k].p); return Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10; }
const coma = n => n.toFixed(1).replace('.', ',');
function chatReflect() {
  const rub = DATA.rubrica, weak = rub.filter((r, i) => chat.ans[i] >= 3).map(r => esc(r[0]));
  say('bot', `Este es tu resumen:<br>${rub.map((r, i) => `${esc(r[0])}: <b>${DATA.niveles[chat.ans[i]].n}</b>`).join('<br>')}<br><br>Tu nota sugerida es <b>${coma(chatSuggest())}</b> (es una guía, no la nota final).${weak.length ? `<br>Por fortalecer: <b>${weak.join(', ')}</b>.` : ''}<br><br>Escribe tu reflexión: ¿qué fortaleza destacas y qué vas a mejorar?`);
  controls('<textarea id="refl" rows="3" maxlength="1000" aria-label="Tu reflexión"></textarea><button class="btn principal" data-send>Enviar autoevaluación</button><button class="btn" data-restart>Empezar de nuevo</button>');
}
async function chatSend() {
  const txt = $('#refl').value.trim();
  if (txt.length < 10) { $('#refl').placeholder = 'Escribe al menos una frase (10 caracteres).'; $('#refl').focus(); return; }
  if (demo || !CONFIG.API_URL) { say('bot', 'En la demostración no se envían respuestas.'); return; }
  say('user', esc(txt)); controls('<span>Enviando…</span>');
  const detalle = Object.fromEntries(DATA.rubrica.map((r, i) => [r[0], DATA.niveles[chat.ans[i]].n]));
  try {
    const d = await api({ action: 'autoevaluacion', curso: session.curso, documento: session.documento, clave: session.clave, periodo: chat.periodo, detalle, notaSugerida: chatSuggest(), reflexion: txt });
    if (!d.ok) throw new Error(d.error);
    say('bot', '¡Listo! Tu autoevaluación quedó registrada. Gracias por reflexionar.'); controls('<button class="btn" data-restart>Hacer otra autoevaluación</button>');
  } catch { say('bot', 'No pudimos enviar tus respuestas. Inténtalo de nuevo.'); controls('<button class="btn principal" data-retry>Reintentar</button>'); chat.retry = txt; }
}
function chatClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.per) { chat.periodo = +b.dataset.per; say('user', `Periodo ${chat.periodo}`); chatAsk(0); }
  else if (b.dataset.lvl) { const i = +b.dataset.i, k = +b.dataset.lvl; chat.ans[i] = k; say('user', `<b>${DATA.niveles[k].n}.</b> ${esc(DATA.rubrica[i][1][DATA.niveles.length - 1 - k])}`); chatAsk(i + 1); }
  else if ('send' in b.dataset) chatSend();
  else if ('restart' in b.dataset) chatStart();
  else if ('retry' in b.dataset) { chatReflect(); $('#refl').value = chat.retry; }
}

/* =========================================================================
   RECURSOS: guías, talleres, videos y libro (se leen de la hoja de Google)
   ========================================================================= */
const idYT = u => (String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(u) ? u : '');
const idDrive = u => (String(u).match(/(?:\/d\/|[?&]id=)([\w-]{20,})/) || [])[1] || (/^[\w-]{25,}$/.test(u) ? u : '');
// Admite enlaces de Google Drive o cualquier PDF publicado con https
function enlacePDF(u) {
  const id = idDrive(u); if (id) return { ver: `https://drive.google.com/file/d/${id}/preview`, bajar: `https://drive.google.com/uc?export=download&id=${id}` };
  return /^https:\/\//i.test(u) ? { ver: u, bajar: u } : null;
}
const Rec = {
  guias: [], talleres: [], videos: [], libro: [], actual: 0, cap: 0,
  poner(d) {
    this.guias = d.guias; this.talleres = d.talleres; this.libro = d.libro;
    this.videos = d.videos.map(v => ({ ...v, yt: idYT(v.enlace) })).filter(v => v.yt);
    this.lista('#guias-out', this.guias, 'Las guías aparecerán aquí a medida que se publiquen.'); this.lista('#talleres-out', this.talleres, 'Los talleres aparecerán aquí a medida que se publiquen.');
    $('#playlist').innerHTML = this.videos.map((v, i) => `<li><button data-v="${i}">${esc(v.titulo)}</button></li>`).join('');
    $('#caps').innerHTML = this.libro.length > 1 ? this.libro.map((c, i) => `<button class="btn" data-cap="${i}">${esc(c.titulo)}</button>`).join('') : '';
  },
  lista(sel, a, vacio) {
    const per = [...new Set(a.map(x => String(x.periodo)))].sort();
    $(sel).innerHTML = a.length ? per.map(p => `<h3>Periodo ${esc(p)}</h3><ul class="docs">${a.filter(x => String(x.periodo) === p).map(x => {
      const l = enlacePDF(x.enlace);
      return `<li class="card ${l ? '' : 'pend'}"><div><b>${esc(x.titulo)}</b>${x.detalle ? `<p>${esc(x.detalle)}</p>` : ''}</div>${l ? `<div class="acciones"><button class="btn principal" data-ver="${esc(l.ver)}" data-title="${esc(x.titulo)}">Abrir</button> <a class="btn" href="${esc(l.bajar)}" target="_blank" rel="noopener">Descargar</a></div>` : '<span class="chip">En preparación</span>'}</li>`;
    }).join('')}</ul>`).join('') : `<div class="card">${vacio}</div>`;
  },
  play(i) { const v = this.videos[i]; if (!v) return; this.actual = i; $('#player').src = `https://www.youtube.com/embed/${v.yt}?rel=0`; $$('#playlist button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); },
  verPrimero() { if (!$('#player').getAttribute('src')) this.play(this.actual); },
  abrirLibro(i = this.cap) {
    const c = this.libro[i], l = c && enlacePDF(c.enlace); this.cap = i; $('#book-dl').hidden = !l;
    if (!l) return; if ($('#book').getAttribute('src') !== l.ver) $('#book').src = l.ver; $('#book-dl').href = l.bajar;
    $$('#caps button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  }
};
const respaldo = () => ({ guias: DATA.guias.map(([periodo, titulo, enlace = '']) => ({ periodo, titulo, enlace })), talleres: DATA.talleres.map(([periodo, titulo, enlace = '']) => ({ periodo, titulo, enlace })),
  videos: DATA.videos.map(([titulo, enlace, tema]) => ({ titulo, enlace, tema })), libro: [{ titulo: 'Libro completo', enlace: DATA.libro }] });
async function cargarRecursos() {
  Rec.poner(guardado.leer('aula27_recursos') || respaldo());
  if (!CONFIG.API_URL) return;
  try {
    const d = await (await fetch(CONFIG.API_URL + '?action=recursos')).json(); if (!d.ok) return;
    $('#cursos-list').innerHTML = d.cursos.map(c => `<option value="${esc(c)}">`).join('');
    const antes = $('#player').getAttribute('src'); Rec.poner(d); guardado.poner('aula27_recursos', { guias: d.guias, talleres: d.talleres, videos: d.videos, libro: d.libro });
    if (antes) $$('#playlist button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === Rec.actual)));
    if (!$('#tab-libro').hidden) Rec.abrirLibro();
  } catch { /* se conserva la última lista guardada */ }
}
function abrirVisor(titulo, url) { $('#viewer-title').textContent = titulo; $('#viewer-frame').src = url; $('#viewer').showModal(); }
const verVideo = (titulo, yt) => abrirVisor(titulo, `https://www.youtube.com/embed/${yt}?rel=0`);

/* ---------- Tarjetas de estudio ---------- */
const Deck = { list: [], i: 0 };
function deckLoad() { Deck.list = [...DATA.tarjetas[$('#deck').value]]; Deck.i = 0; deckRender(); }
function deckRender() {
  const [f, b] = Deck.list[Deck.i];
  $('#deck-out').innerHTML = `<p><b>Tarjeta ${Deck.i + 1} de ${Deck.list.length}</b></p>
    <div class="flip"><button class="flip-in" data-dk="flip" aria-label="Voltear tarjeta"><span class="cara frente">${esc(f)}</span><span class="cara dorso">${esc(b)}</span></button></div>
    <p class="acciones"><button class="btn" data-dk="prev">Anterior</button> <button class="btn" data-dk="flip">Voltear</button> <button class="btn principal" data-dk="next">Siguiente</button></p>`;
}
function deckClick(e) {
  const b = e.target.closest('[data-dk]'); if (!b) return;
  if (b.dataset.dk === 'flip') $('.flip').classList.toggle('on');
  else { Deck.i = (Deck.i + (b.dataset.dk === 'next' ? 1 : -1) + Deck.list.length) % Deck.list.length; deckRender(); }
}

/* =========================================================================
   ARRANQUE
   ========================================================================= */
function iniciar() {
  if (demo) session = DEMO;
  $$('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ir-tab]'), s = e.target.closest('[data-sub]'), v = e.target.closest('[data-ver]'), p = e.target.closest('[data-v]'), c = e.target.closest('[data-cap]');
    if (t) showTab(t.dataset.irTab); else if (s) showTab('recursos', s.dataset.sub); else if (v) abrirVisor(v.dataset.title, v.dataset.ver);
    else if (p) Rec.play(+p.dataset.v); else if (c) Rec.abrirLibro(+c.dataset.cap); else if (e.target.id === 'refresh-notas') refreshNotas();
  });
  $('#notas-out').addEventListener('toggle', e => { const i = e.target.dataset && e.target.dataset.i; if (i !== undefined && abiertos) abiertos[e.target.open ? 'add' : 'delete'](+i); }, true);
  $('#login-form').addEventListener('submit', entrar); $('#logout').addEventListener('click', salir);
  $('#chat-controls').addEventListener('click', chatClick);
  $('#viewer-close').addEventListener('click', () => $('#viewer').close()); $('#viewer').addEventListener('close', () => { $('#viewer-frame').src = 'about:blank'; });
  $('#deck').innerHTML = Object.keys(DATA.tarjetas).map(t => `<option>${esc(t)}</option>`).join('');
  $('#deck').addEventListener('change', deckLoad); $('#deck-out').addEventListener('click', deckClick);
  $('#deck-shuffle').addEventListener('click', () => { Deck.list = barajar(Deck.list); Deck.i = 0; deckRender(); });
  deckLoad(); cargarRecursos(); initPractica(); renderSession(); refreshNotas();
  const [t, s] = location.hash.slice(1).split('/');
  if (['notas', 'practica', 'recursos', 'libro'].includes(t)) showTab(t, ['guias', 'talleres', 'tarjetas', 'videos'].includes(s) ? s : undefined); else if (session) showTab('notas');
}
