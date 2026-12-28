/**
 * Matemáticas 10° RJC 2027 — conexión de la hoja de Google con la plataforma
 * --------------------------------------------------------------------------
 * 1. Sube el modelo a Drive, ábrelo y usa Archivo > Guardar como Hojas de cálculo de Google.
 * 2. En esa copia: Extensiones > Apps Script > pega este código y guarda.
 * 3. Ejecuta "preparar" y autoriza.
 * 4. Implementar > Nueva implementación > Aplicación web
 *    (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).
 *
 * Los nombres de las pestañas y los títulos de la primera fila no se deben cambiar.
 */
const HOJAS = ['Estudiantes', 'Notas', 'Guias', 'Talleres', 'Citaciones', 'Seguimiento', 'Videos', 'Libro', 'Configuracion', 'Confirmaciones', 'Autoevaluaciones', 'Juegos'];
const FILA1 = 4; // primera fila de estudiantes en Notas

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Aula 2027')
    .addItem('Generar claves faltantes', 'generarClaves')
    .addItem('Revisar claves y porcentajes', 'revisar')
    .addItem('Rellenar fórmulas de las notas', 'rellenarFormulas')
    .addItem('Publicar cambios de recursos ahora', 'limpiarMemoria').addToUi();
}

/** Ejecutar una vez: revisa las pestañas y ajusta el formato regional. */
function preparar() {
  const l = SpreadsheetApp.getActiveSpreadsheet(), faltan = HOJAS.filter(n => !l.getSheetByName(n));
  if (faltan.length) throw new Error('Faltan estas pestañas del modelo: ' + faltan.join(', '));
  l.setSpreadsheetLocale('es_CO'); l.setSpreadsheetTimeZone('America/Bogota');
  if (!l.getSheetByName('Resumen_Juegos')) {
    l.insertSheet('Resumen_Juegos').getRange('A1').setFormula(`=IFERROR(QUERY(Juegos!A2:L, "select C, D, E, count(A), sum(G), sum(H), avg(I), max(J), max(K) where A is not null group by C, D, E order by C, D label C 'Curso', D 'Estudiante', E 'Juego', count(A) 'Partidas', sum(G) 'Aciertos', sum(H) 'Intentos', avg(I) 'Precisión prom. %', max(J) 'Nivel máx.', max(K) 'Mejor racha'", 0), "Aún no hay partidas registradas")`);
  }
  rellenarFormulas(); limpiarMemoria();
}

/* ------------------------------ Herramientas del menú ------------------------------ */
const hoja_ = n => SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n);

function nuevaClave_(usadas) { // ej. KMRT-4729, sin letras ni números que se confundan
  const L = 'ABCDEFGHJKMNPQRTUVWXYZ', N = '23456789', al = s => s[Math.floor(Math.random() * s.length)]; let c;
  do { c = al(L) + al(L) + al(L) + al(L) + '-' + al(N) + al(N) + al(N) + al(N); } while (usadas.has(norm_(c)));
  usadas.add(norm_(c)); return c;
}
function generarClaves() {
  const h = hoja_('Estudiantes'), n = h.getLastRow() - 1; if (n < 1) return;
  const v = h.getRange(2, 1, n, 5).getDisplayValues(), usadas = new Set(v.flatMap(f => [norm_(f[3]), norm_(f[4])]).filter(Boolean));
  h.getRange(2, 4, n, 2).setValues(v.map(f => f[2].trim() ? [f[3].trim() || nuevaClave_(usadas), f[4].trim() || nuevaClave_(usadas)] : [f[3], f[4]]));
}
function revisar() {
  const h = hoja_('Notas'), t = h.getRange(1, 1, 3, h.getLastColumn()), m = estructura_(t.getDisplayValues()), p3 = t.getValues()[2], msg = [];
  m.periodos.forEach(p => { const s = Math.round(p.acts.reduce((x, c) => x + (Number(p3[c]) || 0), 0) * 1000) / 10; msg.push(`${p.nombre}: los porcentajes suman ${s} %${s === 100 ? ' ✓' : '  ← debería ser 100 %'}`); });
  const cuenta = {}; estudiantes_().forEach(e => [e.clave, e.claveAcu].filter(Boolean).forEach(c => { cuenta[c] = (cuenta[c] || 0) + 1; }));
  const rep = Object.keys(cuenta).filter(c => cuenta[c] > 1), corta = Object.keys(cuenta).filter(c => c.length < 6);
  msg.push(rep.length ? 'Claves repetidas (no permiten entrar): ' + rep.join(', ') : 'No hay claves repetidas ✓');
  if (corta.length) msg.push('Claves muy cortas, fáciles de adivinar: ' + corta.join(', '));
  SpreadsheetApp.getUi().alert(msg.join('\n'));
}
/** Reescribe las fórmulas de nombre, nota de periodo y definitiva en todas las filas con código. */
function rellenarFormulas() {
  const h = hoja_('Notas'), m = estructura_(h.getRange(1, 1, 3, h.getLastColumn()).getDisplayValues()), n = h.getLastRow() - FILA1 + 1; if (n < 1) return;
  const col = c => h.getRange(1, c + 1).getA1Notation().replace(/\d/g, ''), filas = f => Array.from({ length: n }, (_, i) => [f(FILA1 + i)]);
  const busca = c => f => `=IFERROR(INDEX(Estudiantes!$${c}$2:$${c},MATCH($A${f},Estudiantes!$A$2:$A,0))&"","")`;
  h.getRange(FILA1, 2, n, 1).setFormulas(filas(busca('B'))); h.getRange(FILA1, 3, n, 1).setFormulas(filas(busca('C')));
  m.periodos.forEach(p => { const a = col(p.ini), b = col(p.nota - 1); // incluye la columna gris para que las columnas nuevas entren solas
    h.getRange(FILA1, p.nota + 1, n, 1).setFormulas(filas(f => `=IFERROR(ROUND(SUMPRODUCT($${a}$3:$${b}$3,$${a}${f}:$${b}${f})/SUMPRODUCT($${a}$3:$${b}$3*ISNUMBER($${a}${f}:$${b}${f})),1),"")`)); });
  const c = m.periodos.map(p => col(p.nota));
  h.getRange(FILA1, m.definitiva + 1, n, 1).setFormulas(filas(f => `=IFERROR(ROUND((${c.map(x => `N(${x}${f})*${x}$3`).join('+')})/(${c.map(x => `ISNUMBER(${x}${f})*${x}$3`).join('+')}),1),"")`));
}
function limpiarMemoria() { CacheService.getScriptCache().remove('recursos'); }

/* ------------------------------ Lectura de la hoja ------------------------------ */
function norm_(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase(); }
const si_ = v => v === true || norm_(v) === 'si' || norm_(v) === 'true' || norm_(v) === 'verdadero';
const texto_ = v => String(v == null ? '' : v).trim();
const num_ = v => { const n = parseFloat(String(v).replace('%', '').replace(',', '.')); return isNaN(n) ? null : n; };
const fecha_ = v => Object.prototype.toString.call(v) === '[object Date]' ? Utilities.formatDate(v, 'America/Bogota', 'yyyy-MM-dd') : texto_(v);
const datos_ = n => hoja_(n).getDataRange().getValues().slice(1);

function estudiantes_() {
  return hoja_('Estudiantes').getDataRange().getDisplayValues().slice(1).filter(f => f[0].trim() && f[2].trim())
    .map(f => ({ codigo: f[0].trim(), curso: f[1].trim(), nombre: f[2].trim(), clave: norm_(f[3]), claveAcu: norm_(f[4]) }));
}
/** Ubica las columnas de cada periodo a partir de los títulos (índices desde 0). */
function estructura_(t) {
  const m = { periodos: [], definitiva: -1, obs: -1 }; let ini = 3;
  for (let c = 3; c < t[1].length; c++) {
    const k = norm_(t[1][c]);
    if (/^notaperiodo\d$/.test(k)) {
      const p = { nombre: 'Periodo ' + k.slice(-1), ini: ini, nota: c, acts: [], obs: -1 };
      for (let x = ini; x < c; x++) { const q = norm_(t[1][x]); if (q === 'observaciones') p.obs = x; else if (q) p.acts.push(x); }
      m.periodos.push(p); ini = c + 1;
    } else if (k.indexOf('definitiva') === 0) m.definitiva = c;
    else if (k === 'observaciones' && m.definitiva >= 0) m.obs = c;
  }
  return m;
}
function config_() {
  const c = {}; datos_('Configuracion').forEach(f => { c[norm_(f[0])] = f[1]; }); const n = (k, d) => num_(c[k]) === null ? d : num_(c[k]);
  return { minima: n('notaminimaparaaprobar', 3), niveles: [['Superior', n('superiordesde', 4.6)], ['Alto', n('altodesde', 4)], ['Básico', n('basicodesde', 3)], ['Bajo', 0]], grupo: si_(c.mostrarpromediodelcurso) };
}

/* ------------------------------ Servicio web ------------------------------ */
function doGet(e) {
  try { return json_((e && e.parameter && e.parameter.action) === 'recursos' ? recursos_() : { ok: true, mensaje: 'Conexión lista' }); }
  catch (err) { console.error(err); return json_({ ok: false, error: 'Error del servidor' }); }
}
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents), q = quien_(d.curso, d.clave); if (!q.ok) return json_(q);
    if (d.action === 'login') return json_({ ok: true, estudiante: informe_(q.est, q.rol) });
    const est = q.est, candado = LockService.getScriptLock(), n = v => Math.max(0, Math.min(100000, Number(v) || 0));
    const txt = (s, k) => String(s == null ? '' : s).slice(0, k).replace(/^[=+\-@]/, "'$&"); // evita que un texto se lea como fórmula
    candado.waitLock(15000);
    try {
      if (d.action === 'confirmar') {
        if (q.rol !== 'acudiente') return json_({ ok: false, error: 'Solo el acudiente puede confirmar la citación.' });
        const c = citaciones_(est).find(x => x.id === d.id); if (!c) return json_({ ok: false, error: 'No encontramos esa citación.' });
        if (!c.confirmada) hoja_('Confirmaciones').appendRow([new Date(), c.id, est.codigo, est.nombre]);
        SpreadsheetApp.flush(); return json_({ ok: true, citaciones: citaciones_(est) });
      }
      if (q.rol !== 'estudiante') return json_({ ok: false, error: 'Esta acción es solo para estudiantes.' });
      if (d.action === 'juego') {
        const ac = n(d.aciertos), it = n(d.intentos), f = new Date(Number(d.ts)); if (!it) return json_({ ok: true });
        hoja_('Juegos').appendRow([isNaN(f) ? new Date() : f, est.codigo, est.curso, est.nombre, txt(d.modo, 60), txt(d.config, 300), ac, it, Math.round(ac / it * 100), n(d.nivel), n(d.racha), n(d.segundos)]);
      } else if (d.action === 'autoevaluacion') {
        hoja_('Autoevaluaciones').appendRow([new Date(), est.codigo, est.curso, est.nombre, n(d.periodo), n(d.notaSugerida), txt(d.reflexion, 2000), txt(Object.entries(d.detalle || {}).map(x => x[0] + ': ' + x[1]).join(' · '), 2000)]);
      } else return json_({ ok: false, error: 'Acción no válida' });
    } finally { candado.releaseLock(); }
    return json_({ ok: true });
  } catch (err) { console.error(err); return json_({ ok: false, error: 'Error del servidor. Inténtalo de nuevo.' }); }
}

/** El curso y la clave identifican al estudiante; la clave dice si entra él o su acudiente. */
function quien_(curso, clave) {
  const memoria = CacheService.getScriptCache(), k = norm_(clave), cu = norm_(curso), fallos = Number(memoria.get('fallos') || 0);
  if (fallos >= 300) return { ok: false, error: 'Demasiados intentos. Espera 10 minutos.' };
  const r = !k || !cu ? [] : estudiantes_().filter(e => norm_(e.curso) === cu).flatMap(e => [...(e.clave === k ? [{ est: e, rol: 'estudiante' }] : []), ...(e.claveAcu === k ? [{ est: e, rol: 'acudiente' }] : [])]);
  if (r.length > 1) return { ok: false, error: 'Esta clave está repetida. Avísale a tu docente.' };
  if (!r.length) { memoria.put('fallos', String(fallos + 1), 600); return { ok: false, error: 'No encontramos ese curso con esa clave. Revisa los dos datos.' }; }
  return { ok: true, est: r[0].est, rol: r[0].rol };
}

function citaciones_(est) {
  const conf = datos_('Confirmaciones').filter(f => texto_(f[2]) === est.codigo), h = hoja_('Citaciones').getDataRange(), v = h.getValues(), t = h.getDisplayValues(), yo = [norm_(est.codigo), norm_(est.curso), 'todos'];
  return v.map((f, i) => ({ f: f, t: t[i] })).slice(1).filter(x => x.f[1] && texto_(x.f[3]) && si_(x.f[9]) && String(x.t[3]).split(/[,;]/).some(p => yo.indexOf(norm_(p)) >= 0))
    .map(x => { const c = conf.find(y => texto_(y[1]) === texto_(x.f[0]));
      return { id: texto_(x.f[0]), fecha: fecha_(x.f[1]), hora: x.t[2].trim(), motivo: texto_(x.f[5]), lugar: texto_(x.f[6]), estado: texto_(x.f[7]) || 'Programada', compromisos: texto_(x.f[8]), confirmada: c ? fecha_(c[0]) : '' }; })
    .sort((a, b) => a.fecha < b.fecha ? -1 : 1);
}

function informe_(est, rol) {
  const v = hoja_('Notas').getDataRange().getDisplayValues(), m = estructura_(v), cfg = config_(), filas = v.slice(3).filter(f => f[0].trim());
  const f = filas.find(x => x[0].trim() === est.codigo) || v[1].map(() => ''), peso = c => num_(v[2][c]) || 0;
  const todos = estudiantes_(), del = new Set(todos.filter(e => norm_(e.curso) === norm_(est.curso)).map(e => e.codigo)), grupo = filas.filter(x => del.has(x[0].trim()));
  const prom = c => { const a = grupo.map(x => num_(x[c])).filter(x => x !== null); return cfg.grupo && a.length >= 5 ? Math.round(a.reduce((s, x) => s + x, 0) / a.length * 10) / 10 : null; }; // mínimo 5 para no revelar notas ajenas
  const juegos = {}; datos_('Juegos').filter(x => texto_(x[1]) === est.codigo).forEach(x => { const j = juegos[x[4]] = juegos[x[4]] || { juego: texto_(x[4]), partidas: 0, aciertos: 0, intentos: 0 }; j.partidas++; j.aciertos += Number(x[6]) || 0; j.intentos += Number(x[7]) || 0; });
  const auto = {}; datos_('Autoevaluaciones').filter(x => texto_(x[1]) === est.codigo).forEach(x => { auto[x[4]] = Number(x[5]) || null; }); // vale la última de cada periodo
  return { nombre: est.nombre, curso: est.curso, rol: rol, definitiva: f[m.definitiva].trim(), observaciones: m.obs < 0 ? '' : f[m.obs].trim(), promedioCurso: prom(m.definitiva), escala: { minima: cfg.minima, niveles: cfg.niveles },
    periodos: m.periodos.map((p, i) => {
      const total = p.acts.reduce((s, c) => s + peso(c), 0), pub = p.acts.reduce((s, c) => s + (num_(f[c]) !== null ? peso(c) : 0), 0);
      return { nombre: p.nombre, peso: peso(p.nota), nota: f[p.nota].trim(), avance: total ? Math.round(pub / total * 100) : 0, observaciones: p.obs < 0 ? '' : f[p.obs].trim(), promedioCurso: prom(p.nota), autoevaluacion: auto[i + 1] || null,
        actividades: p.acts.map(c => ({ nombre: v[1][c].trim(), peso: v[2][c].trim().replace(/[,.]0+ ?%/, '%'), valor: f[c].trim() })) };
    }),
    citaciones: citaciones_(est), practica: Object.values(juegos),
    seguimiento: datos_('Seguimiento').filter(x => texto_(x[1]) === est.codigo && texto_(x[4]) && si_(x[5])).map(x => ({ fecha: fecha_(x[0]), tipo: texto_(x[3]), comentario: texto_(x[4]) })).sort((a, b) => a.fecha < b.fecha ? 1 : -1) };
}

function recursos_() {
  const memoria = CacheService.getScriptCache(), g = memoria.get('recursos'); if (g) return JSON.parse(g);
  const filas = n => datos_(n).filter(f => texto_(f[1]));
  // El enlace solo se entrega si la columna "Aprobada" o "Publicado" dice Sí
  const docs = n => filas(n).map(f => ({ periodo: f[0], titulo: texto_(f[1]), detalle: texto_(f[2]), enlace: si_(f[4]) ? texto_(f[3]) : '' }));
  const r = { ok: true, guias: docs('Guias'), talleres: docs('Talleres').filter(t => t.enlace), cursos: [...new Set(estudiantes_().map(e => e.curso).filter(Boolean))].sort(), libro: docs('Libro').filter(c => c.enlace).sort((a, b) => a.periodo - b.periodo),
    videos: filas('Videos').filter(f => texto_(f[2])).map(f => ({ tema: norm_(f[0]), titulo: texto_(f[1]), enlace: texto_(f[2]) })) };
  const s = JSON.stringify(r); if (s.length < 90000) memoria.put('recursos', s, 300); // hasta 5 minutos
  return r;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
