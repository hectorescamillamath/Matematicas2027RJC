'use strict';
/* =========================================================================
   GENERADORES DE EJERCICIOS
   Cada generador gX(nivel 1-5) devuelve:
   { q: enunciado, ans: [números], tol, pasos: [solución paso a paso], svg?, multi?, unit?, frac?, ph }
   ========================================================================= */
const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[ri(0, a.length - 1)];
const barajar = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = ri(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const R = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const fmt = n => String(R(n, 4)).replace('-', '−').replace('.', ',');
const par = n => n < 0 ? `(${fmt(n)})` : fmt(n);              // negativos entre paréntesis
const aprox = (x, d = 2) => (Math.abs(x - R(x, d)) < 1e-9 ? '= ' : '≈ ') + fmt(R(x, d));
const sin = d => Math.sin(d * Math.PI / 180), cos = d => Math.cos(d * Math.PI / 180), tan = d => Math.tan(d * Math.PI / 180);
const deg = r => r * 180 / Math.PI;
const nz = () => pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]);
const gran = s => `<b class="expr">${s}</b>`;
// Polinomio a·v² + b·v + c con signos bien escritos
const pl = (a, b, c, v = 'x') => [[a, v + '²'], [b, v], [c, '']].filter(t => t[0]).map((t, i) => {
  const ab = Math.abs(t[0]), body = (ab === 1 && t[1] ? '' : ab) + t[1];
  return i ? (t[0] < 0 ? ' − ' : ' + ') + body : (t[0] < 0 ? '−' : '') + body;
}).join('') || '0';

/* ---------- Aritmética ---------- */
function gArit(L) {
  const m = [10, 20, 50, 100, 200][L - 1];
  const op = pick(['+', '−', ...(L > 1 ? ['×'] : []), ...(L > 2 ? ['÷'] : []), ...(L > 3 ? ['^', '√'] : []), ...(L > 4 ? ['mix'] : [])]);
  let q, a, pasos;
  if (op === '+') {
    const x = ri(1, m), y = ri(1, m), dy = Math.floor(y / 10) * 10; q = `${x} + ${y}`; a = x + y;
    pasos = dy && y % 10 ? [`Separa ${y} = ${dy} + ${y % 10}.`, `${x} + ${dy} = ${x + dy}`, `${x + dy} + ${y % 10} = ${a}`] : [`${x} + ${y} = ${a}`];
  } else if (op === '−') {
    let x = ri(1, m), y = ri(1, m); if (L < 3 && y > x) [x, y] = [y, x]; q = `${x} − ${y}`; a = x - y;
    pasos = a < 0 ? [`Como ${y} es mayor que ${x}, el resultado es negativo.`, `${y} − ${x} = ${-a}`, `Entonces ${x} − ${y} = ${fmt(a)}`] : [`Busca cuánto le falta a ${y} para llegar a ${x}.`, `${y} + ${a} = ${x}, así que ${x} − ${y} = ${a}`];
  } else if (op === '×') {
    const x = L < 3 ? ri(2, 12) : ri(11, 10 * L), y = L < 3 ? ri(2, 12) : ri(2, 9), d = Math.floor(x / 10) * 10; q = `${x} × ${y}`; a = x * y;
    pasos = x > 10 && x % 10 ? [`Separa ${x} = ${d} + ${x % 10}.`, `${d} × ${y} = ${d * y} y ${x % 10} × ${y} = ${x % 10 * y}`, `${d * y} + ${x % 10 * y} = ${a}`] : [`${x} × ${y} es sumar ${y} veces el número ${x}.`, `${x} × ${y} = ${a}`];
  } else if (op === '÷') {
    const y = ri(2, 12), z = ri(2, 4 + 3 * L); q = `${y * z} ÷ ${y}`; a = z;
    pasos = [`Busca qué número multiplicado por ${y} da ${y * z}.`, `${y} × ${z} = ${y * z}, así que ${y * z} ÷ ${y} = ${z}`];
  } else if (op === '^') {
    const e = L > 4 && Math.random() < .4 ? ri(4, 8) : pick([2, 3]), b = e > 3 ? 2 : ri(2, e === 2 ? 12 : 5); q = `${b}<sup>${e}</sup>`; a = b ** e;
    pasos = [`El exponente indica cuántas veces se multiplica la base: ${b}<sup>${e}</sup> = ${Array(e).fill(b).join(' × ')}`, `${b}<sup>${e}</sup> = ${a}`];
  } else if (op === '√') {
    if (L > 4 && Math.random() < .4) { const n = ri(2, 9); q = `∛${n ** 3}`; a = n; pasos = [`Busca un número que multiplicado tres veces por sí mismo dé ${n ** 3}.`, `${n} × ${n} × ${n} = ${n ** 3}, así que ∛${n ** 3} = ${n}`]; }
    else { const n = ri(2, 8 + 3 * L); q = `√${n * n}`; a = n; pasos = [`Busca un número positivo que multiplicado por sí mismo dé ${n * n}.`, `${n} × ${n} = ${n * n}, así que √${n * n} = ${n}`]; }
  } else {
    const x = ri(2, 20), y = ri(2, 9), z = ri(2, 9), w = ri(1, 20);
    if (Math.random() < .5) { q = `${x} + ${y} × ${z} − ${w}`; a = x + y * z - w; pasos = [`Primero la multiplicación: ${y} × ${z} = ${y * z}`, `Queda ${x} + ${y * z} − ${w}. Resuelve de izquierda a derecha: ${x} + ${y * z} = ${x + y * z}`, `${x + y * z} − ${w} = ${fmt(a)}`]; }
    else { q = `(${x} + ${y}) × ${z}`; a = (x + y) * z; pasos = [`Primero el paréntesis: ${x} + ${y} = ${x + y}`, `Luego la multiplicación: ${x + y} × ${z} = ${a}`]; }
  }
  return { q: `Calcula: ${gran(q)}`, ans: [a], tol: 0, pasos, ph: 'Tu respuesta' };
}

/* ---------- Operaciones entre fracciones ---------- */
const mcd = (a, b) => b ? mcd(b, a % b) : Math.abs(a);
const mcm = (a, b) => a * b / mcd(a, b);
const simp = ([n, d]) => { const g = mcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g, s * d / g]; };
const fr = ([n, d]) => d === 1 ? fmt(n) : `${n < 0 ? '−' : ''}<span class="fr"><span>${Math.abs(n)}</span><span>${d}</span></span>`;
const frq = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;   // fracción con texto libre
const frT = ([n, d]) => d === 1 ? fmt(n) : `${fmt(n)}/${d}`;
const FR = {
  '+': ([a, b], [c, d]) => [a * (mcm(b, d) / b) + c * (mcm(b, d) / d), mcm(b, d)],
  '−': ([a, b], [c, d]) => [a * (mcm(b, d) / b) - c * (mcm(b, d) / d), mcm(b, d)],
  '×': ([a, b], [c, d]) => [a * c, b * d],
  '÷': ([a, b], [c, d]) => [a * d, b * c]
};
function pasosFrac(x, op, y) { // desarrollo de una sola operación
  const r = FR[op](x, y), s = simp(r), p = [];
  if (op === '+' || op === '−') {
    const m = mcm(x[1], y[1]), u = m / x[1], v = m / y[1];
    if (x[1] === y[1]) p.push(`Los denominadores son iguales: conserva el ${x[1]} y ${op === '+' ? 'suma' : 'resta'} los numeradores.`);
    else {
      p.push(`Halla el mínimo común múltiplo de los denominadores: mcm(${x[1]}, ${y[1]}) = ${m}`);
      p.push(`Amplifica cada fracción para que tenga denominador ${m}: ${fr(x)} = ${fr([x[0] * u, m])} &nbsp;y&nbsp; ${fr(y)} = ${fr([y[0] * v, m])}`);
    }
    p.push(`${fr([x[0] * u, m])} ${op} ${fr([y[0] * v, m])} = ${frq(`${fmt(x[0] * u)} ${op} ${par(y[0] * v)}`, m)} = ${r[0] === 0 ? '0' : fr2(r)}`);
  } else if (op === '×') p.push(`Multiplica numerador por numerador y denominador por denominador: ${frq(`${fmt(x[0])} × ${par(y[0])}`, `${x[1]} × ${y[1]}`)} = ${fr2(r)}`);
  else {
    p.push(`Dividir entre una fracción es multiplicar por su inversa: ${fr(x)} ÷ ${fr(y)} = ${fr(x)} × ${fr2([y[1], y[0]])}`);
    p.push(`${frq(`${fmt(x[0])} × ${y[1]}`, `${x[1]} × ${y[0]}`)} = ${fr2(r)}`);
  }
  const g = mcd(r[0], r[1]);
  if (r[0] !== 0 && g > 1) p.push(`Simplifica dividiendo entre ${g}: ${fr2(r)} = ${fr(s)}`);
  return { p, s };
}
const fr2 = ([n, d]) => `${n < 0 ? '−' : ''}<span class="fr"><span>${Math.abs(n)}</span><span>${d}</span></span>`; // muestra también /1
const propia = (mx, mn = 2) => { let d, n; do { d = ri(mn, mx); n = ri(1, d - 1 || 1); } while (mcd(n, d) !== 1); return [n, d]; };
function gFrac(L) {
  let x, y, op, q, pasos, s;
  if (L <= 4) {
    if (L === 1) { const d = ri(3, 12); x = [ri(1, d - 1), d]; y = [ri(1, d - 1), d]; op = pick(['+', '−']); if (op === '−' && x[0] < y[0]) [x, y] = [y, x]; }
    else if (L === 2) { const d = ri(2, 6), k = ri(2, 4); x = [ri(1, d - 1), d]; do { y = [ri(1, d * k - 1), d * k]; } while (mcd(...y) !== 1); if (Math.random() < .5) [x, y] = [y, x]; op = pick(['+', '−']); if (op === '−' && x[0] / x[1] < y[0] / y[1]) [x, y] = [y, x]; }
    else if (L === 3) { x = propia(9); do { y = propia(9); } while (y[1] === x[1]); op = pick(['+', '−', '×']); }
    else { x = [pick([1, 1, -1]) * ri(1, 9), ri(2, 9)]; x = simp(x); if (x[1] === 1) x = [x[0], pick([2, 3, 5])].map((v, i, a) => i ? a[1] : (v % a[1] === 0 ? v + 1 : v)); y = propia(9); op = pick(['÷', '÷', '×', '−']); }
    q = `${fr2(x)} ${op} ${fr2(y)}`; ({ p: pasos, s } = pasosFrac(x, op, y));
  } else {
    x = propia(6); y = propia(6); const z = propia(6);
    if (Math.random() < .5) {
      op = pick(['+', '−']); q = `${fr(x)} ${op} ${fr(y)} × ${fr(z)}`;
      const a = pasosFrac(y, '×', z), b = pasosFrac(x, op, a.s);
      pasos = ['Primero la multiplicación, luego la ' + (op === '+' ? 'suma' : 'resta') + '.', ...a.p, `Queda ${fr(x)} ${op} ${fr(a.s)}.`, ...b.p]; s = b.s;
    } else {
      q = `( ${fr(x)} + ${fr(y)} ) ÷ ${fr(z)}`; const a = pasosFrac(x, '+', y);
      const b = pasosFrac(a.s, '÷', z); pasos = ['Primero el paréntesis.', ...a.p, `Queda ${fr2(a.s)} ÷ ${fr(z)}.`, ...b.p]; s = b.s;
    }
  }
  return { q: `Calcula y simplifica: ${gran(q)}`, ans: [s[0] / s[1]], tol: 1e-9, frac: s, pasos, ph: 'Ej.: 3/4 o −2' };
}

/* ---------- Ecuaciones de primer grado ---------- */
function gLin(L) {
  const v = pick(['x', 'y', 'z', 't', 'n', 'm', 'k', 'w']), s = ri(-10, 10);
  const mov = b => b > 0 ? `Resta ${b} en ambos lados` : `Suma ${-b} en ambos lados`;
  const div = (a, r) => a === 1 ? `${v} = ${fmt(r)}` : `Divide entre ${par(a)} en ambos lados: ${v} = ${frq(fmt(r), fmt(a))} = ${fmt(r / a)}`;
  let l, r, pasos;
  if (L === 1) { const a = nz(); l = pl(0, 1, a, v); r = s + a; pasos = [`${mov(a)}: ${v} = ${fmt(r)} ${a > 0 ? '−' : '+'} ${Math.abs(a)}`, `${v} = ${fmt(s)}`]; r = fmt(r); }
  else if (L === 2) { const a = nz(); l = pl(0, a, 0, v); r = fmt(a * s); pasos = [div(a, a * s)]; }
  else if (L === 3) { const a = nz(), b = nz(); l = pl(0, a, b, v); r = fmt(a * s + b); pasos = [`${mov(b)}: ${pl(0, a, 0, v)} = ${r} ${b > 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(a * s)}`, div(a, a * s)]; }
  else if (L === 4 || Math.random() < .5) {
    let a, c = nz(), b, d; pasos = [];
    if (L === 4) { a = nz(); if (c === a) c = a + 1; b = nz(); d = (a - c) * s + b; l = pl(0, a, b, v); }
    else { a = ri(2, 6); if (c === a) c = a + 1; const e = nz(); b = a * e; d = (a - c) * s + b; l = `${a}(${pl(0, 1, e, v)})`; pasos.push(`Aplica la propiedad distributiva: ${l} = ${pl(0, a, b, v)}`); }
    r = pl(0, c, d, v);
    pasos.push(`${c > 0 ? 'Resta' : 'Suma'} ${pl(0, Math.abs(c), 0, v)} en ambos lados: ${pl(0, a - c, b, v)} = ${fmt(d)}`);
    pasos.push(`${mov(b)}: ${pl(0, a - c, 0, v)} = ${fmt(d - b)}`);
    if (a - c !== 1) pasos.push(div(a - c, d - b));
  } else {
    const a = ri(2, 6), c = ri(-6, 6); let b = nz(); const res = a * c - b;
    return { q: `Resuelve para <b>${v}</b>: ${gran(`${frq(pl(0, 1, b, v), a)} = ${fmt(c)}`)}`, ans: [res], tol: 0, ph: `Valor de ${v}`,
      pasos: [`Multiplica por ${a} en ambos lados: ${pl(0, 1, b, v)} = ${a} × ${par(c)} = ${fmt(a * c)}`, `${mov(b)}: ${v} = ${fmt(a * c)} ${b > 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(res)}`] };
  }
  pasos.push(`Comprueba: al reemplazar ${v} = ${fmt(s)} en la ecuación, los dos lados dan lo mismo.`);
  return { q: `Resuelve para <b>${v}</b>: ${gran(`${l} = ${r}`)}`, ans: [s], tol: 0, pasos, ph: `Valor de ${v}` };
}

/* ---------- Ecuaciones de segundo grado ---------- */
function gQuad(L) {
  let a = 1, r1 = ri(1, 6), r2 = ri(1, 6), eq, pasos;
  const fac = r => r === 0 ? 'x' : `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
  const sol = (p, q) => p === q ? `Hay una única solución: x = ${fmt(p)}` : `Soluciones: x = ${fmt(p)} y x = ${fmt(q)}`;
  if (L === 2) { do { r1 = ri(-8, 8); r2 = ri(-8, 8); } while (!r1 || !r2 || r1 + r2 === 0); }
  if (L === 3) {
    const f = ri(0, 2), n = ri(2, 10);
    if (f === 0) { eq = `x² = ${n * n}`; r1 = n; r2 = -n; pasos = [`Saca raíz cuadrada en ambos lados. Recuerda los dos signos: x = ±√${n * n}`, `√${n * n} = ${n}`, sol(n, -n)]; }
    else if (f === 1) { const b = nz(); eq = `${pl(1, b, 0)} = 0`; r1 = 0; r2 = -b; pasos = [`Como no hay término independiente, saca factor común x: x${fac(-b)} = 0`, `Un producto es cero si alguno de sus factores es cero: x = 0 o x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = 0`, sol(0, -b)]; }
    else { a = ri(2, 5); eq = `${pl(a, 0, -a * n * n)} = 0`; r1 = n; r2 = -n; pasos = [`Suma ${a * n * n} en ambos lados: ${a}x² = ${a * n * n}`, `Divide entre ${a}: x² = ${n * n}`, `Saca raíz cuadrada: x = ±√${n * n} = ±${n}`, sol(n, -n)]; }
  } else if (L >= 4) { a = ri(L === 4 ? 2 : 1, L === 4 ? 3 : 4); do { r1 = ri(-7, 7); r2 = ri(-7, 7); } while (!r1 || !r2 || r1 + r2 === 0); }
  if (!eq) {
    const b = -a * (r1 + r2), c = a * r1 * r2, D = b * b - 4 * a * c, q = Math.sqrt(D);
    eq = L === 5 ? `${pl(a, b, 0)} = ${fmt(-c)}` : `${pl(a, b, c)} = 0`; pasos = [];
    if (L === 5) pasos.push(`Pasa todo a un lado: ${pl(a, b, c)} = 0`);
    if (a === 1) pasos.push(`Busca dos números que sumados den ${fmt(b)} y multiplicados den ${fmt(c)}: son ${fmt(-r1)} y ${fmt(-r2)}`, `Factoriza: ${fac(r1)}${fac(r2)} = 0`, 'Iguala cada factor a cero.');
    else pasos.push(`Identifica los coeficientes: a = ${a}, b = ${fmt(b)}, c = ${fmt(c)}`, `Calcula el discriminante: b² − 4ac = ${par(b)}² − 4(${a})(${fmt(c)}) = ${D}`,
      `Usa la fórmula general: x = ${frq(`−${par(b)} ± √${D}`, `2(${a})`)} = ${frq(`${fmt(-b)} ± ${q}`, 2 * a)}`,
      ...(q ? [`Con +: ${frq(fmt(-b + q), 2 * a)} = ${fmt((-b + q) / (2 * a))}. Con −: ${frq(fmt(-b - q), 2 * a)} = ${fmt((-b - q) / (2 * a))}`] : []));
    pasos.push(sol(Math.max(r1, r2), Math.min(r1, r2)));
  }
  return { q: `Halla las soluciones reales. Si hay dos, sepáralas con punto y coma. ${gran(eq)}`, ans: [r1, r2], tol: 0, multi: true, pasos, ph: 'Ej.: 2; −3' };
}

/* ---------- Dibujo de triángulos (lados a,b,c; ángulos A,B,C opuestos) ---------- */
function svgTri(a, b, c, lab = {}) {
  const cA = (b * b + c * c - a * a) / (2 * b * c), Cx = b * cA, Cy = b * Math.sqrt(Math.max(0, 1 - cA * cA));
  const W = 280, H = 190, xs = [0, c, Cx], x0 = Math.min(...xs), x1 = Math.max(...xs);
  const s = Math.min((W - 90) / (x1 - x0), (H - 80) / Cy), ox = (W - (x1 - x0) * s) / 2, oy = (H - Cy * s) / 2;
  const T = ([x, y]) => [ox + (x - x0) * s, H - oy - y * s];
  const V = { A: T([0, 0]), B: T([c, 0]), C: T([Cx, Cy]) };
  const G = [0, 1].map(i => (V.A[i] + V.B[i] + V.C[i]) / 3);
  const off = (p, d, sg = 1) => { const dx = (p[0] - G[0]) * sg, dy = (p[1] - G[1]) * sg, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * d, p[1] + dy / l * d]; };
  const tx = (p, t, w = 13) => `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${w}" font-weight="700" fill="#0B2A5B">${t}</text>`;
  let o = `<polygon points="${[V.A, V.B, V.C].map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="#DCEAFF" stroke="#0B2A5B" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const k of 'ABC') o += tx(off(V[k], 15), k, 15);
  const sd = { a: [V.B, V.C], b: [V.A, V.C], c: [V.A, V.B] };
  for (const k in sd) if (lab[k] !== undefined) o += tx(off([(sd[k][0][0] + sd[k][1][0]) / 2, (sd[k][0][1] + sd[k][1][1]) / 2], 25), `${k} = ${lab[k]}`);
  for (const k of 'ABC') if (lab[k] === undefined || k === 'C' && lab.C === '90') continue; else o += tx(off(V[k], 27, -1), lab[k], 12);
  if (lab.C === '90') {
    const u = q => { const dx = q[0] - V.C[0], dy = q[1] - V.C[1], l = Math.hypot(dx, dy); return [dx / l * 12, dy / l * 12]; }, e1 = u(V.A), e2 = u(V.B), C = V.C;
    o += `<polyline points="${C[0] + e1[0]},${C[1] + e1[1]} ${C[0] + e1[0] + e2[0]},${C[1] + e1[1] + e2[1]} ${C[0] + e2[0]},${C[1] + e2[1]}" fill="none" stroke="#0B2A5B" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="figura" role="img" aria-label="Triángulo con los datos del problema">${o}</svg>`;
}

/* ---------- Teorema de Pitágoras ---------- */
function gPyth(L) {
  const T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  let a, b, c, u;
  if (L <= 2) { const k = ri(1, L === 1 ? 2 : 4); [a, b, c] = pick(T.slice(0, L === 1 ? 2 : 5)).map(x => x * k); u = L === 1 ? 'c' : pick(['a', 'b']); }
  else if (L === 3 || (L === 5 && Math.random() < .33)) { const f = L === 3 ? () => ri(3, 15) : () => ri(20, 150) / 10; a = f(); b = f(); c = Math.hypot(a, b); u = 'c'; }
  else {
    c = L === 4 ? ri(10, 25) : ri(100, 300) / 10;
    const x = L === 4 ? ri(3, c - 2) : R(c * ri(20, 90) / 100, 1); u = pick(['a', 'b']);
    if (u === 'a') { b = x; a = Math.sqrt(c * c - x * x); } else { a = x; b = Math.sqrt(c * c - x * x); }
  }
  const S = { a, b, c }, lab = { C: '90' }; for (const k of 'abc') lab[k] = k === u ? '?' : fmt(S[k]);
  const o = u === 'a' ? 'b' : 'a', ans = R(S[u]), q2 = x => fmt(R(x * x, 4));
  const pasos = u === 'c'
    ? ['Buscas la hipotenusa, así que usa c² = a² + b².', `c² = ${fmt(a)}² + ${fmt(b)}² = ${q2(a)} + ${q2(b)} = ${fmt(R(a * a + b * b, 4))}`, `Saca raíz cuadrada: c = √${fmt(R(a * a + b * b, 4))} ${aprox(c)}`]
    : [`Buscas un cateto, así que despeja: ${u}² = c² − ${o}².`, `${u}² = ${fmt(c)}² − ${fmt(S[o])}² = ${q2(c)} − ${q2(S[o])} = ${fmt(R(c * c - S[o] ** 2, 4))}`, `Saca raíz cuadrada: ${u} = √${fmt(R(c * c - S[o] ** 2, 4))} ${aprox(S[u])}`];
  return { svg: svgTri(a, b, c, lab), q: `Triángulo rectángulo con ángulo recto en C. Halla el lado <b>${u}</b> (redondea a 2 decimales si hace falta).`, ans: [ans], tol: .02, pasos, ph: 'Longitud del lado' };
}

/* ---------- Razones trigonométricas en el triángulo rectángulo ---------- */
function gTrigR(L) {
  const A = L === 1 ? pick([30, 45, 60]) : ri(15, 75), K = ri(6, 30);
  const sd = [['a', 'c'], ['b', 'c'], ['a', 'b'], ['b', 'a'], ['c', 'a'], ['c', 'b']], an = [['A', 'ab'], ['A', 'ac'], ['A', 'bc']];
  const [u, g] = pick(L === 1 ? sd.slice(0, 2) : L === 2 ? sd.slice(0, 4) : L === 3 ? sd : L === 4 ? an : [...sd, ...an]);
  const rol = { a: 'el cateto opuesto', b: 'el cateto adyacente', c: 'la hipotenusa' };
  const S = {}, lab = { C: '90' }; let ans, tol = .02, pasos, q, unit = '';
  if (u === 'A') {
    let raz, inv, n, d;
    if (g === 'ab') { S.a = ri(3, 20); S.b = ri(3, 20); S.c = Math.hypot(S.a, S.b); [raz, inv, n, d] = ['tan', 'tan⁻¹', 'a', 'b']; ans = deg(Math.atan(S.a / S.b)); }
    else { S.c = ri(8, 25); const x = ri(3, S.c - 1); if (g === 'ac') { S.a = x; S.b = Math.sqrt(S.c ** 2 - x * x); [raz, inv, n, d] = ['sen', 'sen⁻¹', 'a', 'c']; ans = deg(Math.asin(x / S.c)); } else { S.b = x; S.a = Math.sqrt(S.c ** 2 - x * x); [raz, inv, n, d] = ['cos', 'cos⁻¹', 'b', 'c']; ans = deg(Math.acos(x / S.c)); } }
    for (const k of g) lab[k] = fmt(S[k]); lab.A = '?'; tol = .11; unit = '°'; q = 'Halla el ángulo <b>A</b> en grados (1 decimal).';
    pasos = [`Conoces ${rol[n]} (${n}) y ${rol[d]} (${d}). La razón que los relaciona es ${raz} A = ${frq(n, d)}.`, `${raz} A = ${frq(fmt(S[n]), fmt(S[d]))} ${aprox(S[n] / S[d], 4)}`, `Usa la función inversa (calculadora en grados): A = ${inv}(${fmt(R(S[n] / S[d], 4))}) ${aprox(ans, 1)}°`]; ans = R(ans, 1);
  } else {
    S[g] = K;
    if (g === 'c') { S.a = K * sin(A); S.b = K * cos(A); } else if (g === 'a') { S.c = K / sin(A); S.b = K / tan(A); } else { S.c = K / cos(A); S.a = K * tan(A); }
    lab[g] = K; lab[u] = '?'; lab.A = A + '°';
    const par2 = [u, g].sort().join(''), [raz, n, d, f] = { ac: ['sen', 'a', 'c', sin(A)], bc: ['cos', 'b', 'c', cos(A)], ab: ['tan', 'a', 'b', tan(A)] }[par2];
    pasos = [`Buscas ${rol[u]} (${u}) y conoces ${rol[g]} (${g}). La razón que los relaciona es ${raz} A = ${frq(n, d)}.`,
      u === n ? `Despeja: ${u} = ${g} · ${raz} A` : `Despeja: ${u} = ${frq(g, `${raz} A`)}`,
      u === n ? `${u} = ${K} · ${raz} ${A}° ≈ ${K} · ${fmt(R(f, 4))} ${aprox(S[u])}` : `${u} = ${frq(K, `${raz} ${A}°`)} ≈ ${frq(K, fmt(R(f, 4)))} ${aprox(S[u])}`];
    ans = R(S[u]); q = `Halla el lado <b>${u}</b> (2 decimales).`;
  }
  return { svg: svgTri(S.a, S.b, S.c, lab), q: q + '<br><small>a es opuesto al ángulo A, b es adyacente y c es la hipotenusa.</small>', ans: [ans], tol, unit, pasos, ph: u === 'A' ? 'Ángulo en grados' : 'Longitud del lado' };
}

/* ---------- Triángulos oblicuos: teoremas del seno y del coseno ---------- */
function gTri(L) {
  const kind = L === 1 ? 'ALA' : L === 2 ? 'LAL' : L === 3 ? 'LLL' : L === 4 ? 'LLA' : pick(['ALA', 'LAL', 'LLL', 'LLA']);
  let a, b, c, lab, q, ans, tol = .02, pasos, unit = '';
  if (kind === 'ALA') {
    const A = ri(30, 80), B = ri(30, 80), C = 180 - A - B, u = pick(['b', 'c']); a = ri(8, 30); b = a * sin(B) / sin(A); c = a * sin(C) / sin(A);
    lab = { a, A: A + '°', B: B + '°' }; lab[u] = '?'; const U = u.toUpperCase(), X = u === 'b' ? B : C, v = u === 'b' ? b : c; ans = R(v); q = `Halla el lado <b>${u}</b> (2 decimales).`;
    pasos = [...(u === 'c' ? [`Halla el ángulo C: 180° − ${A}° − ${B}° = ${C}°`] : []), `Conoces un lado y su ángulo opuesto (a y A): usa el teorema del seno, ${frq(u, `sen ${U}`)} = ${frq('a', 'sen A')}`, `Despeja: ${u} = ${frq(`a · sen ${U}`, 'sen A')} = ${frq(`${a} · sen ${X}°`, `sen ${A}°`)}`, `${u} ≈ ${frq(`${a} · ${fmt(R(sin(X), 4))}`, fmt(R(sin(A), 4)))} ${aprox(v)}`];
  } else if (kind === 'LAL') {
    let A; do { A = ri(30, 120); } while (A === 90); b = ri(6, 30); c = ri(6, 30); a = Math.sqrt(b * b + c * c - 2 * b * c * cos(A));
    lab = { b, c, A: A + '°', a: '?' }; ans = R(a); q = 'Halla el lado <b>a</b> (2 decimales).';
    pasos = ['Conoces dos lados y el ángulo entre ellos: usa el teorema del coseno, a² = b² + c² − 2bc · cos A', `a² = ${b}² + ${c}² − 2(${b})(${c}) · cos ${A}°`, `a² ≈ ${b * b} + ${c * c} − ${2 * b * c} · ${par(R(cos(A), 4))} ${aprox(a * a)}`, `Saca raíz cuadrada: a ≈ √${fmt(R(a * a))} ${aprox(a)}`];
  } else if (kind === 'LLL') {
    a = ri(6, 20); b = ri(6, 20); c = ri(Math.abs(a - b) + 2, a + b - 2);
    const X = pick(['A', 'B', 'C']), [p, m, n] = X === 'A' ? [a, b, c] : X === 'B' ? [b, a, c] : [c, a, b], [lp, lm, ln] = X === 'A' ? 'abc' : X === 'B' ? 'bac' : 'cab';
    const k = (m * m + n * n - p * p) / (2 * m * n), v = deg(Math.acos(k)); ans = R(v, 1); tol = .11; unit = '°';
    lab = { a, b, c }; lab[X] = '?'; q = `Halla el ángulo <b>${X}</b> en grados (1 decimal).`;
    pasos = [`Conoces los tres lados: despeja el coseno en el teorema del coseno, cos ${X} = ${frq(`${lm}² + ${ln}² − ${lp}²`, `2${lm}${ln}`)}`, `cos ${X} = ${frq(`${m}² + ${n}² − ${p}²`, `2(${m})(${n})`)} = ${frq(fmt(m * m + n * n - p * p), 2 * m * n)} ${aprox(k, 4)}`, `${X} = cos⁻¹(${fmt(R(k, 4))}) ${aprox(v, 1)}°`];
  } else {
    const A = ri(30, 110); a = ri(10, 30); b = ri(5, a - 1); const k = b * sin(A) / a, B = deg(Math.asin(k)); c = a * sin(180 - A - B) / sin(A);
    lab = { a, b, A: A + '°', B: '?' }; ans = R(B, 1); tol = .11; unit = '°'; q = 'Halla el ángulo <b>B</b> en grados (1 decimal).';
    pasos = [`Conoces a y su ángulo opuesto A: usa el teorema del seno, ${frq('sen B', 'b')} = ${frq('sen A', 'a')}`, `Despeja: sen B = ${frq('b · sen A', 'a')} = ${frq(`${b} · sen ${A}°`, a)} ${aprox(k, 4)}`, `B = sen⁻¹(${fmt(R(k, 4))}) ${aprox(B, 1)}°`, 'Como b es menor que a, el ángulo B es agudo y esta es la única solución.'];
  }
  return { svg: svgTri(a, b, c, lab), q, ans: [ans], tol, unit, pasos, vid: kind[0] === 'A' || kind === 'LLA' ? /seno: ejemplo/i : /coseno/i, ph: unit ? 'Ángulo en grados' : 'Longitud del lado' };
}

/* ---------- Ecuaciones trigonométricas (0° ≤ x < 360°) ---------- */
const TV = { sin: { 30: '1/2', 45: '√2/2', 60: '√3/2' }, cos: { 30: '√3/2', 45: '√2/2', 60: '1/2' }, tan: { 30: '√3/3', 45: '1', 60: '√3' } };
const TK = { sin: [2, { 30: '1', 45: '√2', 60: '√3' }], cos: [2, { 30: '√3', 45: '√2', 60: '1' }], tan: [3, { 30: '√3', 45: '3', 60: '3√3' }] };
function gTrigEq(L) {
  const fn = pick(['sin', 'cos', 'tan']), t = pick([30, 45, 60]), neg = L > 1 && Math.random() < .5;
  const nm = fn === 'sin' ? 'sen' : fn, arg = L === 5 ? '2x' : 'x', cx = L === 3 || L === 4 || (L === 5 && Math.random() < .5);
  const sg = neg ? '−' : '', rhs = sg + (cx ? TK[fn][1][t] : TV[fn][t]), lhs = (cx ? TK[fn][0] + ' ' : '') + `${nm} ${arg}`;
  const base = fn === 'sin' ? (neg ? [180 + t, 360 - t] : [t, 180 - t]) : fn === 'cos' ? (neg ? [180 - t, 180 + t] : [t, 360 - t]) : (neg ? [180 - t, 360 - t] : [t, 180 + t]);
  const ans = (L === 5 ? base.flatMap(v => [v / 2, (v + 360) / 2]) : base).sort((x, y) => x - y);
  const cuad = { sin: ['I y II', 'III y IV'], cos: ['I y IV', 'II y III'], tan: ['I y III', 'II y IV'] }[fn][neg ? 1 : 0];
  const forma = v => v === t ? `${t}°` : v < 180 ? `180° − ${t}° = ${v}°` : v < 270 && v === 180 + t ? `180° + ${t}° = ${v}°` : `360° − ${t}° = ${v}°`;
  const pasos = [...(cx ? [`Divide entre ${TK[fn][0]} para despejar: ${nm} ${arg} = ${sg}${TV[fn][t]}`] : []),
    `Halla el ángulo de referencia (sin el signo): ${nm} ${t}° = ${TV[fn][t]}, así que es ${t}°`,
    `${nm} es ${neg ? 'negativo' : 'positivo'} en los cuadrantes ${cuad}.`, `${arg} = ${forma(base[0])} &nbsp;y&nbsp; ${arg} = ${forma(base[1])}`,
    ...(L === 5 ? [`Como x va de 0° a 360°, 2x va de 0° a 720°: suma 360° a cada valor. 2x = ${[...base, ...base.map(v => v + 360)].join('°, ')}°`, `Divide entre 2: x = ${ans.map(fmt).join('°; ')}°`] : [])];
  return { q: `Resuelve para 0° ≤ x &lt; 360°. Separa las soluciones con punto y coma. ${gran(`${lhs} = ${rhs}`)}`, ans, tol: .05, multi: true, unit: '°', pasos, ph: 'Ej.: 30; 150' };
}
