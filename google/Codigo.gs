/**
 * Matemáticas 10° RJC 2027 — conexión con Google Sheets
 * -----------------------------------------------------
 * 1. Hoja nueva > Extensiones > Apps Script > pega este código.
 * 2. Ejecuta "instalar" una vez: crea todas las pestañas con sus fórmulas.
 * 3. Implementar > Nueva implementación > Aplicación web
 *    (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).
 *
 * Pestaña NOTAS: una fila por estudiante. Las tres primeras filas son los títulos:
 *   fila 1 = periodo · fila 2 = actividad · fila 3 = porcentaje.
 *   Para agregar una actividad, inserta una columna DENTRO del bloque del periodo
 *   (antes de la columna gris angosta) y escribe su nombre y su porcentaje.
 *   Celda vacía = "Sin publicar". La nota se calcula solo con lo publicado.
 */
const FILAS = 300, FILA1 = 4; // estudiantes previstos y primera fila de estudiantes
const AZUL = '#0B2A5B', CELESTE = '#E6F0FF';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Aula 2027')
    .addItem('Revisar porcentajes', 'revisarPorcentajes')
    .addItem('Rellenar fórmulas de las notas', 'rellenarFormulas')
    .addItem('Generar claves para quienes no tienen', 'generarClaves')
    .addItem('Publicar cambios de recursos ahora', 'limpiarMemoria').addToUi();
}

function instalar() {
  const l = SpreadsheetApp.getActiveSpreadsheet();
  l.setSpreadsheetLocale('es_CO'); l.setSpreadsheetTimeZone('America/Bogota');
  if (!l.getSheetByName('Notas')) crearNotas_(l);
  const lista = (nombre, titulos, filas, casilla) => {
    if (l.getSheetByName(nombre)) return;
    const h = l.insertSheet(nombre);
    h.getRange(1, 1, 1, titulos.length).setValues([titulos]).setBackground(AZUL).setFontColor('#FFFFFF').setFontWeight('bold');
    if (filas.length) h.getRange(2, 1, filas.length, filas[0].length).setValues(filas);
    if (casilla) h.getRange(2, casilla, 100, 1).insertCheckboxes();
    h.setFrozenRows(1); h.setColumnWidth(2, 330); h.setColumnWidth(3, 260); h.setColumnWidth(4, 330);
  };
  lista('Guias', ['Periodo', 'Título', 'Descripción (opcional)', 'Enlace del PDF', 'Aprobada'], GUIAS_.map(g => [g[0], g[1], '', '']), 5);
  lista('Talleres', ['Periodo', 'Título', 'Descripción (opcional)', 'Enlace del PDF', 'Publicado'], [], 5);
  lista('Videos', ['Tema', 'Título', 'Enlace de YouTube'], VIDEOS_.map(v => [v[0], v[1], 'https://www.youtube.com/watch?v=' + v[2]]));
  lista('Libro', ['Orden', 'Título', 'Descripción (opcional)', 'Enlace del PDF', 'Publicado'], [[1, 'Libro completo (texto de 2026)', '', 'https://drive.google.com/file/d/18qJeVXECTi9NJO0Xao6EZQ6P6kk2MshT/view']], 5);
  lista('Autoevaluaciones', ['Fecha', 'Curso', 'Documento', 'Nombre', 'Periodo', 'Nota sugerida', 'Reflexión', 'Detalle'], []);
  lista('Juegos', ['Fecha', 'Curso', 'Documento', 'Nombre', 'Juego', 'Detalle', 'Aciertos', 'Intentos', 'Precisión %', 'Nivel máx.', 'Mejor racha', 'Segundos'], []);
  const v = l.getSheetByName('Videos');
  v.getRange('A1').setNote('Tema de práctica al que pertenece: arit, frac, lin, quad, pit, raz, gen o teq. El video aparece como apoyo cuando un estudiante falla en ese tema.');
  if (!l.getSheetByName('Resumen_Juegos')) {
    l.insertSheet('Resumen_Juegos').getRange('A1').setFormula(`=IFERROR(QUERY(Juegos!A2:L, "select B, D, E, count(A), sum(G), sum(H), avg(I), max(J), max(K) where A is not null group by B, D, E order by B, D label B 'Curso', D 'Estudiante', E 'Juego', count(A) 'Partidas', sum(G) 'Aciertos', sum(H) 'Intentos', avg(I) 'Precisión prom. %', max(J) 'Nivel máx.', max(K) 'Mejor racha'", 0), "Aún no hay partidas registradas")`);
  }
  if (l.getSheetByName('Libro').getRange('E2').getValue() !== true) l.getSheetByName('Libro').getRange('E2').setValue(true);
}

function crearNotas_(l) {
  const h = l.insertSheet('Notas', 0);
  const act = [['Talleres', .15], ['Examen parcial 1', .30], ['Examen parcial 2', .30], ['Apuntes, tareas y consultas', .15], ['Autoevaluación', .05], ['Coevaluación', .05]];
  const f1 = ['', '', '', ''], f2 = ['Curso', 'Documento', 'Nombre', 'Clave (opcional)'], f3 = ['', '', '', ''];
  for (let p = 1; p <= 3; p++) {
    act.forEach(a => { f1.push('PERIODO ' + p); f2.push(a[0]); f3.push(a[1]); });
    f1.push('', 'PERIODO ' + p); f2.push('', 'NOTA PERIODO ' + p); f3.push('', 1 / 3);
  }
  f1.push('', ''); f2.push('DEFINITIVA 2027', 'Observaciones'); f3.push('', '');
  const n = f1.length;
  if (h.getMaxColumns() < n) h.insertColumnsAfter(h.getMaxColumns(), n - h.getMaxColumns());
  h.getRange(1, 1, 3, n).setValues([f1, f2, f3]).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  h.getRange(1, 1, 2, n).setBackground(AZUL).setFontColor('#FFFFFF');
  h.getRange(3, 1, 1, n).setBackground(CELESTE).setNumberFormat('0.0%');
  h.getRange(FILA1, 2, FILAS, 1).setNumberFormat('@'); h.getRange(FILA1, 4, FILAS, 1).setNumberFormat('@');
  h.getRange(FILA1, 5, FILAS, n - 5).setNumberFormat('0.0').setHorizontalAlignment('center');
  h.setFrozenRows(3); h.setFrozenColumns(3); h.setColumnWidth(3, 230); h.setColumnWidth(n, 260);
  h.getRange('D2').setNote('Si escribes una clave, el estudiante debe digitarla para ver sus notas. Menú Aula 2027 > Generar claves.');
  for (let p = 0; p < 3; p++) {
    const ini = 5 + p * 8;
    h.setColumnWidth(ini + 6, 14); h.getRange(1, ini + 6, FILAS + 3, 1).setBackground('#C3C9D3');
    h.getRange(FILA1, ini + 7, FILAS, 1).setBackground(CELESTE).setFontWeight('bold');
    h.getRange(FILA1, ini, FILAS, 6).setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(0, 5).setAllowInvalid(true).setHelpText('Nota entre 1,0 y 5,0 (con coma decimal).').build());
    h.getRange(1, ini, 1, 6).shiftColumnGroupDepth(1);
  }
  h.getRange(FILA1, n - 1, FILAS, 1).setBackground(CELESTE).setFontWeight('bold');
  rellenarFormulas();
}

/** Escribe la fórmula de cada periodo y de la definitiva en todas las filas. */
function rellenarFormulas() {
  const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notas'), m = estructura_(h.getRange(1, 1, 3, h.getLastColumn()).getDisplayValues());
  const filas = Math.max(FILAS, h.getLastRow() - 3), col = c => h.getRange(1, c + 1).getA1Notation().replace(/\d/g, '');
  if (h.getMaxRows() < filas + 3) h.insertRowsAfter(h.getMaxRows(), filas + 3 - h.getMaxRows());
  m.periodos.forEach(p => {
    const a = col(p.ini), b = col(p.nota - 1); // incluye la columna gris para que las columnas nuevas entren solas
    h.getRange(FILA1, p.nota + 1, filas, 1).setFormulas(Array.from({ length: filas }, (_, i) => { const f = FILA1 + i;
      return [`=IFERROR(ROUND(SUMPRODUCT($${a}$3:$${b}$3,$${a}${f}:$${b}${f})/SUMPRODUCT($${a}$3:$${b}$3*ISNUMBER($${a}${f}:$${b}${f})),1),"")`]; }));
  });
  const c = m.periodos.map(p => col(p.nota));
  h.getRange(FILA1, m.definitiva + 1, filas, 1).setFormulas(Array.from({ length: filas }, (_, i) => { const f = FILA1 + i;
    return [`=IFERROR(ROUND((${c.map(x => `N(${x}${f})*${x}$3`).join('+')})/(${c.map(x => `ISNUMBER(${x}${f})*${x}$3`).join('+')}),1),"")`]; }));
}

function revisarPorcentajes() {
  const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notas'), r = h.getRange(1, 1, 3, h.getLastColumn()), m = estructura_(r.getDisplayValues()), v = r.getValues()[2];
  SpreadsheetApp.getUi().alert(m.periodos.map(p => { const s = Math.round(p.acts.reduce((t, c) => t + (Number(v[c]) || 0), 0) * 1000) / 10; return `${p.nombre}: ${s} %${s === 100 ? ' ✓' : '  ← debería sumar 100 %'}`; }).join('\n'));
}

function generarClaves() {
  const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notas'), n = h.getLastRow() - 3; if (n < 1) return;
  const r = h.getRange(FILA1, 1, n, 4), v = r.getDisplayValues();
  h.getRange(FILA1, 4, n, 1).setValues(v.map(f => [f[1].trim() && !f[3].trim() ? String(Math.floor(1000 + Math.random() * 9000)) : f[3]]));
}

/** Ubica las columnas de cada periodo a partir de los títulos (índices desde 0). */
function estructura_(t) {
  const m = { periodos: [], definitiva: -1, obs: -1 }; let ini = 4;
  for (let c = 4; c < t[1].length; c++) {
    const k = norm_(t[1][c]);
    if (/^notaperiodo\d$/.test(k)) {
      const p = { nombre: 'Periodo ' + k.slice(-1), ini: ini, nota: c, acts: [], obs: -1 };
      for (let x = ini; x < c; x++) { const q = norm_(t[1][x]); if (q === 'observaciones') p.obs = x; else if (q) p.acts.push(x); }
      m.periodos.push(p); ini = c + 1;
    } else if (k.indexOf('definitiva') === 0) m.definitiva = c;
    else if (k === 'observaciones' && m.periodos.length === 3) m.obs = c;
  }
  return m;
}

/* ------------------------------ Servicio web ------------------------------ */
function doGet(e) {
  try { return json_((e && e.parameter && e.parameter.action) === 'recursos' ? recursos_() : { ok: true, mensaje: 'Conexión lista' }); }
  catch (err) { console.error(err); return json_({ ok: false, error: 'Error del servidor' }); }
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents), r = consultar_(d);
    if (!r.ok || d.action === 'login') return json_(r);
    const est = r.estudiante, l = SpreadsheetApp.getActiveSpreadsheet(), candado = LockService.getScriptLock();
    const txt = (s, n) => String(s == null ? '' : s).slice(0, n).replace(/^[=+\-@]/, "'$&"); // evita que un texto se lea como fórmula
    const num = v => Math.max(0, Math.min(100000, Number(v) || 0));
    candado.waitLock(15000);
    try {
      if (d.action === 'juego') {
        const ac = num(d.aciertos), it = num(d.intentos), f = new Date(Number(d.ts)); if (!it) return json_({ ok: true });
        l.getSheetByName('Juegos').appendRow([isNaN(f) ? new Date() : f, est.curso, "'" + est.documento, est.nombre, txt(d.modo, 60), txt(d.config, 300), ac, it, Math.round(ac / it * 100), num(d.nivel), num(d.racha), num(d.segundos)]);
      } else if (d.action === 'autoevaluacion') {
        l.getSheetByName('Autoevaluaciones').appendRow([new Date(), est.curso, "'" + est.documento, est.nombre, num(d.periodo), num(d.notaSugerida), txt(d.reflexion, 2000), txt(Object.entries(d.detalle || {}).map(x => x[0] + ': ' + x[1]).join(' · '), 2000)]);
      } else return json_({ ok: false, error: 'Acción no válida' });
    } finally { candado.releaseLock(); }
    return json_({ ok: true });
  } catch (err) { console.error(err); return json_({ ok: false, error: 'Error del servidor. Inténtalo de nuevo.' }); }
}

function consultar_(d) {
  const no = { ok: false, error: 'No encontramos esos datos. Revisa el curso, el documento y la clave.' };
  const doc = norm_(d.documento), memoria = CacheService.getScriptCache(), k = 'f' + doc;
  if (!doc || !d.curso) return no;
  if (Number(memoria.get(k) || 0) >= 8) return { ok: false, error: 'Demasiados intentos. Espera 10 minutos.' };
  const v = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notas').getDataRange().getDisplayValues();
  const f = v.slice(3).find(r => norm_(r[1]) === doc && norm_(r[0]) === norm_(d.curso));
  if (!f || (f[3].trim() && f[3].trim() !== String(d.clave || '').trim())) { memoria.put(k, String(Number(memoria.get(k) || 0) + 1), 600); return no; }
  const m = estructura_(v), peso = c => Number(String(v[2][c]).replace('%', '').replace(',', '.')) || 0;
  return { ok: true, estudiante: { nombre: f[2].trim(), curso: f[0].trim(), documento: f[1].trim(), definitiva: m.definitiva < 0 ? '' : f[m.definitiva].trim(), observaciones: m.obs < 0 ? '' : f[m.obs].trim(),
    periodos: m.periodos.map(p => {
      const total = p.acts.reduce((s, c) => s + peso(c), 0), pub = p.acts.reduce((s, c) => s + (/\d/.test(f[c]) ? peso(c) : 0), 0);
      return { nombre: p.nombre, nota: f[p.nota].trim(), avance: total ? Math.round(pub / total * 100) : 0, observaciones: p.obs < 0 ? '' : f[p.obs].trim(),
        actividades: p.acts.map(c => ({ nombre: v[1][c].trim(), peso: v[2][c].trim().replace(/[,.]0+%/, '%'), valor: f[c].trim() })) };
    }) } };
}

function recursos_() {
  const memoria = CacheService.getScriptCache(), g = memoria.get('recursos'); if (g) return JSON.parse(g);
  const l = SpreadsheetApp.getActiveSpreadsheet(), filas = n => l.getSheetByName(n).getDataRange().getValues().slice(1).filter(f => String(f[1]).trim());
  // El enlace solo se entrega si la casilla "Aprobada/Publicado" está marcada
  const docs = n => filas(n).map(f => ({ periodo: f[0], titulo: String(f[1]).trim(), detalle: String(f[2]).trim(), enlace: f[4] === true ? String(f[3]).trim() : '' }));
  const r = { ok: true, guias: docs('Guias'), talleres: docs('Talleres').filter(t => t.enlace), videos: filas('Videos').map(f => ({ tema: norm_(f[0]), titulo: String(f[1]).trim(), enlace: String(f[2]).trim() })),
    libro: docs('Libro').filter(c => c.enlace).sort((a, b) => a.periodo - b.periodo),
    cursos: [...new Set(l.getSheetByName('Notas').getDataRange().getDisplayValues().slice(3).map(f => f[0].trim()).filter(Boolean))].sort() };
  const s = JSON.stringify(r); if (s.length < 90000) memoria.put('recursos', s, 300); // hasta 5 minutos
  return r;
}
function limpiarMemoria() { CacheService.getScriptCache().remove('recursos'); }

function norm_(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase(); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ------------------------ Listas iniciales (se editan en la hoja) ------------------------ */
const GUIAS_ = [
  [1,"Operaciones, potencias y raíces"],
  [1,"Operaciones entre fracciones"],
  [1,"Ecuaciones de primer grado"],
  [1,"Ecuaciones de segundo grado"],
  [1,"Teorema de Pitágoras"],
  [2,"Razones trigonométricas"],
  [2,"Ángulos notables"],
  [2,"Solución de triángulos rectángulos"],
  [2,"Teorema del seno"],
  [2,"Teorema del coseno"],
  [3,"Grados, radianes y signos por cuadrante"],
  [3,"Identidades trigonométricas fundamentales"],
  [3,"Ecuaciones trigonométricas"]
];
const VIDEOS_ = [
  ["pit","Teorema de Pitágoras","Zl08roWOyIo"],
  ["pit","Solución de Triángulos usando Teorema de Pitágoras","LDDzSm9rpV0"],
  ["raz","Razones Trigonométricas","QiLtdiCRHHc"],
  ["raz","Razones Trigonométricas de Ángulos Notables","BrPx7drVTYY"],
  ["raz","Solución de triángulos rectángulos con Ángulos Notables","auKgPc5UHdw"],
  ["raz","Solución de triángulos rectángulos usando calculadora","9PaRHH7GpkY"],
  ["raz","Funciones Trigonométricas inversas","GSEcaCt7Z_U"],
  ["gen","¿Cómo calcular el área de un triángulo sin conocer su altura?","thNzYoGTyNw"],
  ["gen","¿De dónde viene el Teorema de Seno?","ued7qilN76k"],
  ["gen","Teorema de Seno: ejemplo 1","z0BEiLcRh6s"],
  ["gen","Teorema de Seno: ejemplo 2","NtUWh2RQYCs"],
  ["gen","Teorema de Seno: ejemplo 3","t5Lx6rpiMD8"],
  ["gen","¿El Teorema de Seno funciona siempre?","l42y8QoBg10"],
  ["gen","¿De dónde viene el Teorema de Coseno?","rzJ8ro0ipg8"]
];
