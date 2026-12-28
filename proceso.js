'use strict';
/* =========================================================================
   DESEMPEÑO Y CITACIONES (para el estudiante y su acudiente)
   ========================================================================= */
const pideIngreso = q => `<div class="card"><p>Ingresa con tu curso y tu clave para ver ${q}.</p><button class="btn principal" data-ir-tab="inicio">Ingresar</button></div>`;
const aNum = v => { const n = parseFloat(String(v ?? '').replace('%', '').replace(',', '.')); return isNaN(n) ? null : n; };
const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => /^\d{4}-\d\d-\d\d$/.test(f) ? new Date(f + 'T12:00').toLocaleDateString('es-CO', o) : f;
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const nivel = (n, e) => e.niveles.find(x => n >= x[1])[0];

function renderProceso() {
  const s = session;
  if (!s) { $('#desempeno-out').innerHTML = pideIngreso('el desempeño'); $('#citaciones-out').innerHTML = pideIngreso('las citaciones'); $('#cit-n').hidden = true; return; }
  renderDesempeno(s); renderCitaciones(s);
}

/* ---------- Análisis del desempeño ---------- */
// Junta "Examen parcial 1", "Examen parcial 2"… en un mismo tipo de actividad
const tipoDe = a => a.replace(/\s*(n\.?º|#)?\s*\d+\s*$/i, '').trim();
const claveTipo = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/(es|s)$/, '');
function porTipo(s) {
  const m = {};
  s.periodos.forEach(p => p.actividades.forEach(a => {
    const v = aNum(a.valor), w = aNum(a.peso) || 0; if (v === null) return;
    const t = tipoDe(a.nombre), k = claveTipo(t), x = m[k] = m[k] || { t, s: 0, w: 0, n: 0 }; x.s += v * (w || 1); x.w += w || 1; x.n++;
  }));
  return Object.values(m).map(x => ({ t: x.t, v: Math.round(x.s / x.w * 10) / 10, n: x.n })).sort((a, b) => b.v - a.v);
}
function barra(nombre, v, min, grupo) { // escala de 0 a 5
  const t = v === null ? 'Sin notas' : `${nombre}: ${coma(v)}${grupo ? `. Promedio del curso: ${coma(grupo)}` : ''}`;
  return `<li title="${esc(t)}"><span>${esc(nombre)}</span><div class="riel">${v === null ? '' : `<i style="width:${v * 20}%"></i>`}<s style="left:${min * 20}%"></s>${grupo ? `<u style="left:${grupo * 20}%"></u>` : ''}</div><b>${v === null ? '—' : coma(v)}</b></li>`;
}
function metas(s) { // qué falta para alcanzar la nota mínima
  const min = s.escala.minima, m = coma(min), out = [], techo = x => Math.ceil(x * 10 - 1e-6) / 10;
  s.periodos.forEach(p => {
    const w = p.actividades.map(a => [aNum(a.peso) || 0, aNum(a.valor)]), tot = w.reduce((t, x) => t + x[0], 0), pend = w.filter(x => x[1] === null).reduce((t, x) => t + x[0], 0);
    if (!pend || pend === tot) return;
    const x = (min * tot - w.reduce((t, [a, b]) => t + (b === null ? 0 : a * b), 0)) / pend, f = Math.round(pend / tot * 100), n = p.nombre.toLowerCase();
    out.push(x <= 1 ? `El ${m} del ${n} ya está asegurado. Falta por calificar el ${f} %.` : x > 5 ? `Con el ${f} % que falta por calificar no se alcanza ${m} en el ${n}. Conviene hablar con el docente sobre un plan de apoyo.` : `Para terminar el ${n} con ${m} se necesita un promedio de <b>${coma(techo(x))}</b> en el ${f} % que falta por calificar.`);
  });
  const cer = s.periodos.filter(p => p.avance >= 100 && aNum(p.nota) !== null), fal = s.periodos.filter(p => !cer.includes(p));
  if (cer.length && fal.length) {
    const tot = s.periodos.reduce((t, p) => t + p.peso, 0), x = (min * tot - cer.reduce((t, p) => t + p.peso * aNum(p.nota), 0)) / fal.reduce((t, p) => t + p.peso, 0);
    out.push(x <= 1 ? `Con los periodos terminados, la definitiva de ${m} ya está asegurada.` : x > 5 ? `Con los periodos que faltan no se alcanza una definitiva de ${m}. Conviene hablar con el docente.` : `Para una definitiva de ${m} se necesita un promedio de <b>${coma(techo(x))}</b> ${fal.length > 1 ? 'en los periodos que faltan' : `en el ${fal[0].nombre.toLowerCase()}`}.`);
  }
  return out;
}
function renderDesempeno(s) {
  const e = s.escala, def = aNum(s.definitiva), tipos = porTipo(s), g = s.periodos.some(p => p.promedioCurso);
  const alto = (e.niveles.find(n => n[0] === 'Alto') || [0, 4])[1], mt = metas(s);
  const eva = tipos.filter(t => !/^(auto|co)evaluaci/i.test(t.t)), fuertes = eva.filter(t => t.v >= alto), flojos = eva.filter(t => t.v < e.minima); // sin auto ni coevaluación
  const ley = `<p class="leyenda"><span class="l1">Nota</span>${g ? '<span class="l2">Promedio del curso</span>' : ''}<span class="l3">Mínima para aprobar (${coma(e.minima)})</span></p>`;
  const pr = s.practica.map(x => ({ ...x, p: Math.round(x.aciertos / x.intentos * 100) })).sort((a, b) => a.p - b.p);
  const aut = s.periodos.filter(p => p.autoevaluacion);
  $('#desempeno-out').innerHTML = `<div class="notas-cab"><div><h2>Análisis del desempeño</h2><p>${esc(s.nombre)} · Curso ${esc(s.curso)}</p></div>
      <div class="definitiva"><span>Nivel actual</span><b>${def === null ? '—' : esc(nivel(def, e))}</b><small>${def === null ? 'Aún sin notas' : `Definitiva ${coma(def)}`}</small></div></div>
    ${def === null ? '<div class="card" style="margin-bottom:16px">El análisis aparecerá cuando se publiquen las primeras notas.</div>' : ''}
    <div class="rejilla">
    ${def === null ? '' : `<div class="card"><h3>Avance por periodo</h3><ul class="barras">${s.periodos.map(p => barra(p.nombre, aNum(p.nota), e.minima, p.promedioCurso)).join('')}</ul>${ley}</div>
    <div class="card"><h3>Resultado por tipo de actividad</h3><ul class="barras">${tipos.map(t => barra(t.t, t.v, e.minima)).join('')}</ul></div>
    <div class="card"><h3>Fortalezas y aspectos por mejorar</h3><ul class="puntos">
      ${fuertes.map(t => `<li><b>Fortaleza:</b> ${esc(t.t)} (${coma(t.v)}).</li>`).join('')}${flojos.map(t => `<li><b>Por mejorar:</b> ${esc(t.t)} (${coma(t.v)}), por debajo de ${coma(e.minima)}.</li>`).join('')}
      ${!fuertes.length && !flojos.length ? '<li>Los resultados son parejos: están entre el mínimo y el nivel Alto en todas las actividades.</li>' : ''}</ul></div>
    <div class="card"><h3>¿Qué falta para aprobar?</h3>${mt.length ? `<ul class="puntos">${mt.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${s.periodos.every(p => p.avance >= 100) ? `El año está completo. La definitiva es ${coma(def)}.` : 'Se calculará cuando haya notas de un periodo en curso.'}</p>`}</div>`}
    <div class="card"><h3>Práctica en la plataforma</h3>${pr.length ? `<table class="tabla"><thead><tr><th>Tema</th><th>Partidas</th><th>Aciertos</th>${s.rol === 'estudiante' ? '<th></th>' : ''}</tr></thead><tbody>${pr.map(x => { const md = MODES.find(m => m.t === x.juego); return `<tr><td>${esc(x.juego)}</td><td>${x.partidas}</td><td><b>${x.p} %</b></td>${s.rol === 'estudiante' ? `<td>${md ? `<button class="enlace" data-practicar="${md.id}">Practicar</button>` : ''}</td>` : ''}</tr>`; }).join('')}</tbody></table>${pr[0].p < 60 ? `<p style="margin-top:12px">El tema que más conviene repasar es <b>${esc(pr[0].juego)}</b>.</p>` : ''}` : '<p>Todavía no hay partidas registradas en la pestaña Práctica.</p>'}</div>
    <div class="card"><h3>Autoevaluación y nota</h3>${aut.length ? `<table class="tabla"><thead><tr><th>Periodo</th><th>Autoevaluación</th><th>Nota</th></tr></thead><tbody>${aut.map(p => `<tr><td>${esc(p.nombre)}</td><td><b>${coma(p.autoevaluacion)}</b></td><td><b>${p.nota ? esc(p.nota) : '—'}</b></td></tr>`).join('')}</tbody></table>` : '<p>Aún no hay autoevaluaciones enviadas.</p>'}</div>
    <div class="card todo"><h3>Seguimiento del docente</h3>${s.seguimiento.length ? `<ul class="linea">${s.seguimiento.map(x => `<li><div><span class="chip">${esc(x.tipo || 'Comentario')}</span><br><small>${esc(dia(x.fecha))}</small></div><p>${esc(x.comentario)}</p></li>`).join('')}</ul>` : '<p>No hay comentarios publicados.</p>'}</div></div>`;
}

/* ---------- Citaciones ---------- */
function renderCitaciones(s) {
  const h = hoy(), viva = c => c.fecha >= h && !['Cumplida', 'Cancelada', 'No asistió'].includes(c.estado);
  const prox = s.citaciones.filter(viva), ant = s.citaciones.filter(c => !viva(c)).reverse(), n = prox.filter(c => !c.confirmada).length;
  $('#cit-n').hidden = !n; $('#cit-n').textContent = n;
  const una = (c, p) => `<article class="card cita ${p ? '' : 'pasada'}"><div class="dia"><b>${esc(dia(c.fecha, { day: 'numeric' }))}</b><span>${esc(dia(c.fecha, { month: 'short', year: 'numeric' }))}</span></div><div>
      <span class="chip">${esc(c.estado)}</span><p><b>${esc(c.motivo || 'Citación del docente')}</b></p>
      <p>${esc([dia(c.fecha, { weekday: 'long', day: 'numeric', month: 'long' }), c.hora, c.lugar].filter(Boolean).join(' · '))}</p>
      ${c.compromisos ? `<p><b>Compromisos acordados:</b> ${esc(c.compromisos)}</p>` : ''}
      ${c.confirmada ? `<p class="bien">✓ Recibida por el acudiente el ${esc(dia(c.confirmada))}</p>` : p ? s.rol === 'acudiente' ? `<p><button class="btn principal" data-confirmar="${esc(c.id)}">Confirmar que la recibí</button> <span role="status" class="mal"></span></p>` : '<p class="suave">Pendiente: el acudiente debe confirmarla con su clave.</p>' : ''}</div></article>`;
  $('#citaciones-out').innerHTML = `${prox.length ? prox.map(c => una(c, true)).join('') : '<div class="card">No hay citaciones pendientes.</div>'}${ant.length ? `<h3 style="margin-top:26px">Anteriores</h3>${ant.map(c => una(c, false)).join('')}` : ''}`;
}
async function procesoClick(e) {
  const p = e.target.closest('[data-practicar]'), b = e.target.closest('[data-confirmar]');
  if (p) { showTab('practica'); mathStart(p.dataset.practicar); }
  if (!b) return;
  if (demo) { session.citaciones.find(c => c.id === b.dataset.confirmar).confirmada = hoy(); return renderCitaciones(session); }
  const m = b.nextElementSibling; b.disabled = true; b.textContent = 'Confirmando…'; m.textContent = '';
  try {
    const d = await api({ action: 'confirmar', curso: session.curso, clave: session.clave, id: b.dataset.confirmar }); if (!d.ok) throw new Error(d.error);
    session.citaciones = d.citaciones; guardado.poner('aula27_session', session); renderCitaciones(session);
  } catch { b.disabled = false; b.textContent = 'Confirmar que la recibí'; m.textContent = 'No se pudo enviar. Inténtalo de nuevo.'; }
}

/* ---------- Datos ficticios para ?demo ---------- */
function datosDemo(rol) {
  const f = d => { const x = new Date(Date.now() + d * 864e5); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const acts = v => ['Talleres|15%', 'Examen parcial 1|30%', 'Examen parcial 2|30%', 'Apuntes, tareas y consultas|15%', 'Autoevaluación|5%', 'Coevaluación|5%'].map((a, i) => ({ nombre: a.split('|')[0], peso: a.split('|')[1], valor: v[i] || '' }));
  const per = (n, nota, avance, g, au, v) => ({ nombre: 'Periodo ' + n, peso: 33.3, nota, avance, promedioCurso: g, autoevaluacion: au, observaciones: '', actividades: acts(v) });
  return { nombre: 'Estudiante de ejemplo', curso: '1001', rol, definitiva: '3,7', observaciones: 'Estos datos son ficticios.', promedioCurso: 3.5, escala: { minima: 3, niveles: [['Superior', 4.6], ['Alto', 4], ['Básico', 3], ['Bajo', 0]] },
    periodos: [per(1, '3,9', 100, 3.6, 4.4, ['4,5', '3,4', '3,8', '4,2', '4,8', '4,5']), per(2, '3,4', 45, 3.5, null, ['4,3', '2,9']), per(3, '', 0, null, null, [])],
    citaciones: [{ id: 'C001', fecha: f(-40), hora: '7:00 a. m.', motivo: 'Entrega de informes del primer periodo', lugar: 'Salón 204', estado: 'Cumplida', compromisos: 'Revisar los apuntes cada semana.', confirmada: f(-44) }, { id: 'C002', fecha: f(9), hora: '7:00 a. m.', motivo: 'Revisar el avance en los exámenes y acordar un plan de apoyo', lugar: 'Sala de profesores', estado: 'Programada', compromisos: '', confirmada: '' }],
    practica: [{ juego: 'Operaciones entre fracciones', partidas: 4, aciertos: 21, intentos: 40 }, { juego: 'Ecuaciones de primer grado', partidas: 3, aciertos: 26, intentos: 32 }, { juego: 'Teorema de Pitágoras', partidas: 2, aciertos: 15, intentos: 17 }],
    seguimiento: [{ fecha: f(-6), tipo: 'Por mejorar', comentario: 'Debe repasar las operaciones entre fracciones antes del segundo examen.' }, { fecha: f(-20), tipo: 'Fortaleza', comentario: 'Participa con frecuencia y explica sus procedimientos.' }] };
}
