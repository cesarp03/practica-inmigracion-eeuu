'use strict';
/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vista = $('#vista');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mezclar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plano = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const masDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return dia(d); };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fechaEs = f => { const [a, m, d] = f.split('-'); return `${+d} ${MESES[m - 1]} ${a}`; };
let relojAviso;
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(relojAviso); relojAviso = setTimeout(() => a.classList.remove('ver'), 2600); }

/* ---------- Guardado ---------- */
const LLAVE = 'practica-ee-uu-v1';
const VACIO = { srs: {}, dias: {}, casos: {}, mapa: {}, ajustes: { min: 10, tema: 'auto', vel: 1 }, paquete: null };
let S = structuredClone(VACIO);
try { const g = JSON.parse(localStorage.getItem(LLAVE)); if (g) S = { ...S, ...g, ajustes: { ...VACIO.ajustes, ...g.ajustes } }; } catch { /* sin datos previos */ }
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { aviso('No se pudo guardar el avance en este teléfono.'); } }
function contar() { S.dias[dia()] = (S.dias[dia()] || 0) + 1; }
function racha() { let n = 0, i = S.dias[dia()] ? 0 : -1; while (S.dias[masDias(i)]) { n++; i--; } return n; }
function tema() { const t = S.ajustes.tema; if (t === 'auto') delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = t; }

/* ---------- Tarjetas ---------- */
const POR_SIGLA = Object.fromEntries(ESTADOS.map(e => [e.sigla, e]));
const POR_PROCESO = Object.fromEntries(PROCESOS.map(p => [p.id, p]));
const MAZOS = {
  conceptos: { nombre: 'Procesos', que: 'Preguntas sobre cada trámite' },
  formularios: { nombre: 'Formularios', que: 'I-130, I-360, EOIR-26…' },
  siglas: { nombre: 'Siglas', que: 'BIA, MTR, NTA, EAD…' },
  estados: { nombre: 'Estados', que: 'Sigla, capital y ciudades' },
  vocab: { nombre: 'Inglés telefónico', que: 'Frases y términos' }
};
const circuitoTxt = c => c === 'DC' ? 'Circuito de D. C.' : ({ 1: 'Primer', 2: 'Segundo', 3: 'Tercer', 4: 'Cuarto', 5: 'Quinto', 6: 'Sexto', 7: 'Séptimo', 8: 'Octavo', 9: 'Noveno', 10: 'Décimo', 11: 'Undécimo' }[c]) + ' Circuito';
const TARJETAS = [
  ...CONCEPTOS.map(c => ({ id: 'c-' + c.id, mazo: 'conceptos', frente: c.q, clave: c.r, f: c.f, voz: [[c.q, 'es'], null, [c.r, 'es']] })),
  ...FORMULARIOS.map(x => ({ id: 'f-' + x.n, mazo: 'formularios', grande: 1, frente: x.n, pide: '¿Para qué sirve?', clave: x.es, mas: [`<i lang="en">${esc(x.t)}</i>`, `<b>Quién:</b> ${esc(x.q)}`, `<b>No confundir con:</b> ${esc(x.c)}`], f: x.f, voz: [[x.n, 'en'], null, [x.es, 'es'], [x.t, 'en']] })),
  ...SIGLAS.map(x => ({ id: 's-' + x.s, mazo: 'siglas', grande: 1, frente: x.s, pide: '¿Qué significa?', clave: x.es, mas: [`<i lang="en">${esc(x.en)}</i>`, esc(x.d), `<span class="suave">Ejemplo: ${esc(x.ej)}</span>`], f: x.f, comun: !x.f, voz: [[/^[A-Z]{2,5}$/.test(x.s) && !['VAWA', 'DACA', 'FOIA', 'ICE'].includes(x.s) ? x.s.split('').join(' ') : x.s, 'en'], null, [x.en, 'en'], [x.es, 'es'], [x.d, 'es']] })),
  ...ESTADOS.map(x => ({ id: 'e-' + x.sigla, mazo: 'estados', frente: x.nombre_es, pide: x.capital ? '¿Sigla, capital y una ciudad?' : '¿Sigla?', clave: x.capital ? `${x.sigla}, ${x.capital}` : x.sigla, mas: [`Ciudades: ${esc(x.ciudades.join(', '))}`, `Hora: ${esc(x.husos.join(' y '))}`, esc(circuitoTxt(x.circuito))], estado: x.sigla, voz: [[x.nombre_en, 'en'], null, [x.sigla.split('').join(' '), 'en'], ...(x.capital ? [[x.capital, 'en']] : [])] })),
  ...VOCAB.map(x => ({ id: x.id, mazo: 'vocab', frente: x.es, pide: 'Dilo en inglés', clave: x.en, claveEn: 1, mas: [`<span lang="en">${esc(x.ejemplo_en)}</span>`, `<span class="suave">${esc(x.ejemplo_es)}</span>`], voz: [[x.es, 'es'], null, [x.en, 'en'], [x.ejemplo_en, 'en']] }))
];
const POR_ID = Object.fromEntries(TARJETAS.map(t => [t.id, t]));
const delMazo = m => TARJETAS.filter(t => t.mazo === m);
const vencidas = l => l.filter(t => S.srs[t.id] && S.srs[t.id].d <= dia()).sort((a, b) => S.srs[a.id].d < S.srs[b.id].d ? -1 : 1);
const nuevas = l => l.filter(t => !S.srs[t.id]);
const sabidas = l => l.filter(t => S.srs[t.id]?.i >= 7).length;

// Repaso espaciado. nota: 0 no la sabía, 1 con dudas, 2 la sabía
function calificar(id, nota) {
  const c = S.srs[id] || { i: 0, e: 2.3, n: 0 };
  if (nota === 0) { c.i = 0; c.e = Math.max(1.4, c.e - .2); }
  else if (nota === 1) { c.i = c.i < 1 ? 1 : Math.max(1, Math.round(c.i * 1.3)); c.e = Math.max(1.4, c.e - .05); }
  else { c.i = c.i < 1 ? 2 : c.i < 3 ? 4 : Math.round(c.i * c.e); c.e = Math.min(2.8, c.e + .03); }
  c.i = Math.min(c.i, 120); c.n++; c.d = masDias(c.i); S.srs[id] = c; contar(); guardar();
}
function intercalar() { // tarjetas nuevas, alternando mazos
  const colas = Object.keys(MAZOS).map(m => nuevas(delMazo(m))); const r = [];
  while (colas.some(c => c.length)) colas.forEach(c => c.length && r.push(c.shift()));
  return r;
}
function fuenteHtml(ids, comun) {
  ids = (Array.isArray(ids) ? ids : [ids]).filter(i => FUENTES[i]);
  if (!ids.length) return comun ? '<p class="fuente">Sigla de uso común. No se cotejó en una página oficial.</p>' : '';
  return `<div class="fuente">Revisado el ${fechaEs(REVISADO)}. ${ids.map(i => { const x = FUENTES[i]; return `<a href="${x.u}" target="_blank" rel="noopener">${esc(x.t)}</a>${x.p ? ` (${fechaEs(x.p)})` : ''}`; }).join('; ')}.</div>`;
}

/* ---------- Voz ---------- */
const voz = { hay: 'speechSynthesis' in window };
function decir(t, lang = 'es') {
  return new Promise(ok => {
    if (!voz.hay) return ok();
    const u = new SpeechSynthesisUtterance(t), vs = speechSynthesis.getVoices();
    const pref = lang === 'es' ? ['es-US', 'es-MX', 'es-419', 'es'] : ['en-US', 'en'];
    const v = pref.map(p => vs.find(x => x.lang.replace('_', '-').startsWith(p))).find(Boolean);
    if (v) u.voice = v; u.lang = v ? v.lang : (lang === 'es' ? 'es-MX' : 'en-US'); u.rate = S.ajustes.vel;
    u.onend = u.onerror = ok; speechSynthesis.speak(u);
  });
}
const callar = () => voz.hay && speechSynthesis.cancel();
const pausa = ms => new Promise(ok => setTimeout(ok, ms));

/* ---------- Mapa ---------- */
const REGIONES = { todo: 'Todo', Oeste: 'Oeste', 'Medio Oeste': 'Medio Oeste', Sur: 'Sur', Noreste: 'Noreste', capital: 'D. C. y vecinos' };
const CAPITAL = ['DC', 'MD', 'VA', 'DE'];
const zonaDe = s => CAPITAL.includes(s) ? 'capital' : POR_SIGLA[s].region;
const CHICOS = ['DC', 'RI', 'DE'];
const APRETADOS = ['VT', 'NH', 'MA', 'CT', 'RI', 'NJ', 'DE', 'MD', 'DC'];
const lugares = () => S.paquete?.lugares || [];
function mapaSvg() {
  return `<div class="mapa"><svg viewBox="${MAPA.viewBox}" role="group" aria-label="Mapa de Estados Unidos">${ESTADOS.map(e => `<path data-e="${e.sigla}" d="${MAPA.estados[e.sigla].d}"></path>`).join('')}${CHICOS.map(s => `<circle class="toque" data-e="${s}" cx="${MAPA.estados[s].cx}" cy="${MAPA.estados[s].cy}" r="4.5"></circle>`).join('')}<g class="rotulos"></g></svg></div>`;
}
const piezas = (caja, s) => $$(`[data-e="${s}"]`, caja);
function encuadrar(caja, region) {
  const svg = $('svg', caja);
  if (region === 'todo') { svg.setAttribute('viewBox', MAPA.viewBox); return; }
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  ESTADOS.filter(e => region === 'capital' ? CAPITAL.includes(e.sigla) : e.region === region && !['AK', 'HI'].includes(e.sigla)).forEach(e => { const q = piezas(caja, e.sigla)[0].getBBox(); a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x + q.width); d = Math.max(d, q.y + q.height); });
  svg.setAttribute('viewBox', `${a - 12} ${b - 12} ${c - a + 24} ${d - b + 24}`);
}
function rotular(caja, siglas) {
  const an = +$('svg', caja).getAttribute('viewBox').split(' ')[2];
  $$('.toque', caja).forEach(c => c.setAttribute('r', an > 900 ? 5 : an / 60));
  if (an > 900 && siglas.length > 40) siglas = siglas.filter(s => !APRETADOS.includes(s));
  $('.rotulos', caja).innerHTML = siglas.map(s => { const m = MAPA.estados[s], lejos = an > 900, dx = s === 'DC' ? (lejos ? an / 26 : 0) : s === 'MD' ? (lejos ? an / 30 : -an / 14) : s === 'DE' || s === 'RI' ? an / 32 : 0, dy = s === 'DC' ? (lejos ? an / 70 : an / 22) : s === 'MD' ? -an / 50 : 0; return `<text x="${m.cx + dx}" y="${m.cy + dy}" font-size="${an / 42}">${s}</text>`; }).join('');
}
const chipsRegion = `<div class="chips" data-zona>${Object.entries(REGIONES).map(([k, v]) => `<button data-r="${k}" aria-pressed="${k === 'todo'}">${v}</button>`).join('')}</div>`;
function activarZonas(raiz, luego) {
  $$('[data-zona] button', raiz).forEach(b => b.onclick = () => { $$('[data-zona] button', raiz).forEach(x => x.setAttribute('aria-pressed', x === b)); encuadrar(raiz, b.dataset.r); luego?.(); });
}

function verMapa() {
  let modo = 'explorar';
  const hay = lugares().length > 0;
  vista.innerHTML = `<div class="fila entre"><h1>Mapa</h1><button id="reto" class="primario">Practicar</button></div>
    <div class="chips" id="capas"><button data-c="explorar" aria-pressed="true">Siglas</button><button data-c="noveno" aria-pressed="false">Noveno Circuito</button>${hay ? '<button data-c="lugares" aria-pressed="false">Mis lugares</button>' : ''}</div>
    ${mapaSvg()}${chipsRegion}<div id="ficha" class="panel"><p>Toca un estado para ver su sigla, capital, ciudades y hora.</p></div>`;
  const pintar = () => {
    $$('.mapa [data-e]').forEach(p => p.classList.remove('marca'));
    let sig = ESTADOS.map(e => e.sigla);
    if (modo === 'noveno') sig = ESTADOS.filter(e => e.circuito === '9').map(e => e.sigla);
    if (modo === 'lugares') sig = [...new Set(lugares().map(o => o.estado))];
    if (modo !== 'explorar') sig.forEach(s => piezas(vista, s).forEach(p => p.classList.add('marca')));
    rotular(vista, sig);
    if (modo === 'lugares') { const an = +$('.mapa svg').getAttribute('viewBox').split(' ')[2]; $('.rotulos').innerHTML += lugares().filter(o => o.x).map(o => `<circle class="pin" cx="${+o.x}" cy="${+o.y}" r="${an / 130}"></circle>`).join(''); }
  };
  const fichaModo = () => {
    if (modo === 'noveno') $('#ficha').innerHTML = `<h3 style="margin-top:0">Noveno Circuito</h3><p>Alaska, Arizona, California, Hawái, Idaho, Montana, Nevada, Oregón y Washington, más Guam y las Islas Marianas del Norte.</p><p class="suave chico">Cuenta el lugar donde el juez terminó el caso, no donde vive la persona.</p>${fuenteHtml(['ca9', 'l1252'])}`;
    if (modo === 'lugares') $('#ficha').innerHTML = lugares().map(ofHtml).join('');
  };
  $$('#capas button').forEach(b => b.onclick = () => { modo = b.dataset.c; $$('#capas button').forEach(x => x.setAttribute('aria-pressed', x === b)); pintar(); fichaModo(); });
  activarZonas(vista, pintar);
  $('.mapa').onclick = ev => { const s = ev.target.dataset?.e; if (!s) return; $$('.mapa .elegido').forEach(p => p.classList.remove('elegido')); piezas(vista, s).forEach(p => p.classList.add('elegido')); $('#ficha').innerHTML = fichaEstado(s); };
  $('#reto').onclick = () => iniciar(preguntasMapa(10).map(q => ({ tipo: 'mapa', q })), 'Mapa');
  pintar();
}
const ofHtml = o => `<div style="margin-bottom:.8rem"><b>${esc(o.ciudad)}, ${esc(o.estado)}</b><br>${esc(o.direccion || 'Dirección por confirmar')}${o.telefono ? `<br>${esc(o.telefono)}` : ''}${o.nota ? `<br><span class="suave chico">${esc(o.nota)}</span>` : ''}</div>`;
function fichaEstado(s) {
  const e = POR_SIGLA[s], of = lugares().filter(o => o.estado === s);
  return `<div class="fila entre"><h2 style="margin:0">${esc(e.nombre_es)}</h2><b style="font-size:1.6rem">${s}</b></div>
    ${e.nombre_en !== e.nombre_es ? `<p class="suave" lang="en">${esc(e.nombre_en)}</p>` : ''}
    <p>${e.capital ? `<b>Capital:</b> ${esc(e.capital)}<br>` : ''}<b>Ciudades:</b> ${esc(e.ciudades.join(', '))}<br><b>Hora:</b> ${esc(e.husos.join(' y '))}<br><b>Corte federal:</b> ${esc(circuitoTxt(e.circuito))}</p>${of.length ? `<h3>Mis lugares</h3>${of.map(ofHtml).join('')}` : ''}`;
}
function preguntasMapa(n) {
  const peso = e => { const m = S.mapa[e.sigla] || { a: 0, f: 0 }; return (m.f + 1) / (m.a + 1) * (lugares().some(o => o.estado === e.sigla) ? 2 : 1) * (.4 + Math.random()); };
  const tipos = mezclar(['ubicar', 'reconocer', 'sigla', 'capital']);
  return [...ESTADOS].map(e => [peso(e), e]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, e], i) => { let t = tipos[i % 4]; if (t === 'capital' && !e.capital) t = 'sigla'; return { e: e.sigla, t }; });
}
function notaMapa(s, ok) { const m = S.mapa[s] || { a: 0, f: 0 }; ok ? m.a++ : m.f++; S.mapa[s] = m; contar(); guardar(); }

/* ---------- Sesión ---------- */
let ses = null;
function iniciar(pasos, titulo) {
  if (!pasos.length) { aviso('No hay nada pendiente aquí.'); return; }
  ses = { pasos, i: 0, total: pasos.length, bien: 0, hechas: 0, titulo, volver: location.hash || '#hoy' };
  if (location.hash === '#sesion') ruta(); else location.hash = 'sesion';
}
function sesionDelDia() {
  const [nt, nm, nc] = { 5: [8, 3, 0], 10: [14, 4, 1], 15: [22, 6, 1] }[S.ajustes.min];
  const v = vencidas(TARJETAS).slice(0, nt), ya = new Set(v.map(t => t.id));
  const t = [...v, ...intercalar().filter(x => !ya.has(x.id)).slice(0, Math.max(nt - v.length, Math.min(4, nt)))].slice(0, nt + 4);
  const pend = [...CASOS].sort((a, b) => (S.casos[a.id]?.p ?? -1) - (S.casos[b.id]?.p ?? -1));
  iniciar([...mezclar(t).map(x => ({ tipo: 'tarjeta', id: x.id })), ...preguntasMapa(nm).map(q => ({ tipo: 'mapa', q })), ...(nc ? [{ tipo: 'caso', id: pend[0].id }] : [])], 'Sesión del día');
}
function verSesion() {
  if (!ses) { location.hash = 'hoy'; return; }
  document.body.classList.add('enfoque');
  const p = ses.pasos[ses.i];
  if (!p) return finSesion();
  vista.innerHTML = `<div class="fila"><button id="salir" aria-label="Salir de la sesión">Salir</button><div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${ses.pasos.length}" aria-valuenow="${ses.i}"><i style="width:${100 * ses.i / ses.pasos.length}%"></i></div><span class="suave chico">${ses.i + 1} de ${ses.pasos.length}</span></div><div id="paso"></div>`;
  $('#salir').onclick = () => { callar(); const v = ses.volver; ses = null; location.hash = v; };
  ({ tarjeta: pasoTarjeta, mapa: pasoMapa, caso: pasoCaso })[p.tipo](p);
  scrollTo(0, 0);
}
function avanzar(ok) { callar(); ses.hechas++; if (ok) ses.bien++; ses.i++; verSesion(); }
function finSesion() {
  const { bien, hechas, volver } = ses; ses = null;
  vista.innerHTML = `<div class="letrero" style="margin-top:1rem"><h1>Sesión terminada</h1><p>Acertaste ${bien} de ${hechas}. ${racha() > 1 ? `Llevas ${racha()} días seguidos.` : 'Mañana repasas lo que falló.'}</p><a class="boton ancho" style="margin-top:.6rem" href="#hoy">Volver a Hoy</a></div>
    <p class="suave">Lo que marcaste como "No la sabía" vuelve hoy mismo si haces otra sesión.</p>${volver !== '#hoy' ? `<p><a class="boton ancho" href="${esc(volver)}">Seguir donde estaba</a></p>` : ''}`;
}
function pasoTarjeta(p) {
  const t = POR_ID[p.id], caja = $('#paso');
  caja.innerHTML = `<div class="tarjeta"><p class="suave chico" style="margin:0 0 .6rem">${MAZOS[t.mazo].nombre}</p><div class="frente ${t.grande ? 'grande' : ''}">${esc(t.frente)}</div>${t.pide ? `<div class="pide">${t.pide}</div>` : ''}<div class="dorso" hidden></div></div><div class="pie"><button class="primario ancho" id="girar">Ver respuesta</button></div>`;
  $('#girar').onclick = () => {
    const d = $('.dorso'); d.hidden = false;
    d.innerHTML = `<div class="clave" ${t.claveEn ? 'lang="en"' : ''}>${esc(t.clave)}</div>${(t.mas || []).map(m => `<p>${m}</p>`).join('')}${t.estado ? mapaSvg() : ''}${voz.hay ? '<p><button id="oir">Escuchar</button></p>' : ''}${fuenteHtml(t.f, t.comun)}`;
    if (t.estado) { piezas(d, t.estado).forEach(x => x.classList.add('elegido')); if (APRETADOS.includes(t.estado)) encuadrar(d, zonaDe(t.estado)); }
    if ($('#oir')) $('#oir').onclick = async () => { callar(); for (const v of t.voz.slice(t.voz.indexOf(null) + 1)) await decir(...v); };
    $('.pie').innerHTML = `<div class="tres"><button data-n="0">No la sabía</button><button data-n="1">Con dudas</button><button data-n="2" class="primario">La sabía</button></div>`;
    $$('.pie [data-n]').forEach(b => b.onclick = () => { const n = +b.dataset.n; calificar(t.id, n); if (n === 0 && !p.rep) ses.pasos.splice(Math.min(ses.i + 5, ses.pasos.length), 0, { ...p, rep: 1 }); avanzar(n > 0); });
    $('.pie [data-n="2"]').focus({ preventScroll: true });
  };
}
function pasoMapa({ q }) {
  const e = POR_SIGLA[q.e], caja = $('#paso');
  const otros = f => mezclar(ESTADOS.filter(x => x.sigla !== e.sigla && x.capital).sort((a, b) => (a.region === e.region ? 0 : 1) - (b.region === e.region ? 0 : 1)).slice(0, 9)).slice(0, 3).map(f);
  const fin = (ok, extra = '') => {
    notaMapa(e.sigla, ok);
    caja.insertAdjacentHTML('beforeend', `<div class="panel" style="margin-top:.8rem">${extra}${fichaEstado(e.sigla)}</div><div class="pie"><button class="primario ancho" id="sig">Continuar</button></div>`);
    $('#sig').onclick = () => avanzar(ok); $('#sig').scrollIntoView({ block: 'end' }); $('#sig').focus({ preventScroll: true });
  };
  if (q.t === 'ubicar') {
    let sel = null;
    caja.innerHTML = `<div class="letrero" style="margin:1rem 0 .8rem"><h1>${esc(e.nombre_es)} (${e.sigla})</h1><p>Toca dónde está en el mapa.</p></div>${mapaSvg()}${chipsRegion}<div class="pie" id="conf"><button class="primario ancho" disabled>Confirmar</button></div>`;
    activarZonas(caja);
    $('.mapa', caja).onclick = ev => { const s = ev.target.dataset?.e; if (!s || caja.dataset.fin) return; $$('.elegido', caja).forEach(x => x.classList.remove('elegido')); piezas(caja, s).forEach(x => x.classList.add('elegido')); sel = s; $('#conf button').disabled = false; };
    $('#conf button').onclick = () => { caja.dataset.fin = 1; const ok = sel === e.sigla; $$('.elegido', caja).forEach(x => x.classList.remove('elegido')); if (!ok) piezas(caja, sel).forEach(x => x.classList.add('mal')); piezas(caja, e.sigla).forEach(x => x.classList.add('bien')); if (APRETADOS.includes(e.sigla)) encuadrar(caja, zonaDe(e.sigla)); $('#conf').remove(); fin(ok, `<p><b>${ok ? 'Correcto.' : `Tocaste ${esc(POR_SIGLA[sel].nombre_es)}.`}</b></p>`); };
    return;
  }
  const def = {
    reconocer: { t: '¿Qué estado es?', ops: [e.nombre_es, ...otros(x => x.nombre_es)], ok: e.nombre_es, mapa: 1 },
    sigla: { t: `¿Qué estado es ${e.sigla}?`, ops: [e.nombre_es, ...otros(x => x.nombre_es)], ok: e.nombre_es },
    capital: { t: `¿Cuál es la capital de ${e.nombre_es}?`, ops: [e.capital, ...otros(x => x.capital)], ok: e.capital }
  }[q.t];
  caja.innerHTML = `<h1 style="margin:1.2rem 0 .8rem">${esc(def.t)}</h1>${def.mapa ? mapaSvg() : ''}<div style="margin-top:.9rem">${mezclar(def.ops).map(o => `<button class="opcion">${esc(o)}</button>`).join('')}</div>`;
  if (def.mapa) { piezas(caja, e.sigla).forEach(x => x.classList.add('elegido')); if (APRETADOS.includes(e.sigla)) encuadrar(caja, zonaDe(e.sigla)); }
  $$('.opcion', caja).forEach(b => b.onclick = () => { const ok = b.textContent === def.ok; $$('.opcion', caja).forEach(x => { x.disabled = true; if (x.textContent === def.ok) x.classList.add('bien'); }); if (!ok) b.classList.add('mal'); fin(ok); });
}

/* ---------- Casos ---------- */
const nombreResp = (c, id) => c.etiquetas?.[id] || (id === 'no-aplica' ? 'No aplica por ahora' : POR_PROCESO[id].nombre);
function verCasos() {
  vista.innerHTML = `<h1>Casos</h1><p class="suave">Conversaciones ficticias. Elige qué preguntar, clasifica el caso y compara tu nota.</p>
    <div class="lista" style="margin-top:1rem">${CASOS.map(c => { const r = S.casos[c.id]; return `<a href="#caso/${c.id}"><span><b>${esc(c.titulo)}</b><span class="suave chico">${c.idioma === 'en' ? 'En inglés' : 'En español'}</span></span><span class="num">${r ? `${r.p} %` : 'Nuevo'}</span></a>`; }).join('')}</div>`;
}
function pasoCaso(p) {
  const c = CASOS.find(x => x.id === p.id), caja = $('#paso'); let i = 0, pts = 0, max = 0;
  caja.innerHTML = `<h1 style="margin:1.1rem 0 .4rem">${esc(c.titulo)}</h1><div id="charla"></div><div id="ops"></div>`;
  const ch = $('#charla'), ops = $('#ops');
  const bur = (t, quien) => { ch.insertAdjacentHTML('beforeend', `<div class="burbuja ${quien}" lang="${c.idioma}">${esc(t)}</div>`); };
  const bajar = () => ops.scrollIntoView({ block: 'end' });
  bur(c.abre, 'cliente');
  const paso = () => {
    if (i >= c.pasos.length) return clasificar();
    ops.innerHTML = `<h3>${i ? '¿Qué sigues preguntando?' : '¿Qué respondes?'}</h3>` + mezclar(c.pasos[i].op).map(o => `<button class="opcion" lang="${c.idioma}" data-k="${c.pasos[i].op.indexOf(o)}">${esc(o.t)}</button>`).join('');
    $$('.opcion', ops).forEach(b => b.onclick = () => {
      const o = c.pasos[i].op[+b.dataset.k], mejor = c.pasos[i].op.find(x => x.v === 2);
      max += 2; pts += o.v; bur(o.t, 'yo'); bur(o.r, 'cliente');
      ch.insertAdjacentHTML('beforeend', `<div class="juicio v${o.v}">${esc(o.n)}${o.v < 2 ? `<br><b>Mejor:</b> <span lang="${c.idioma}">${esc(mejor.t)}</span> <span class="suave">Respuesta: ${esc(mejor.r)}</span>` : ''}</div>`);
      i++; paso(); bajar();
    });
  };
  const clasificar = () => {
    ops.innerHTML = '<h3>¿Qué proceso podría ser?</h3>' + mezclar(c.op).map(o => `<button class="opcion" data-o="${o}">${esc(nombreResp(c, o))}</button>`).join('');
    $$('.opcion', ops).forEach(b => b.onclick = () => { max += 4; const ok = b.dataset.o === c.resp; if (ok) pts += 4; urgencia(ok, b.dataset.o); bajar(); });
  };
  const urgencia = (ok, dada) => {
    ops.innerHTML = '<h3>¿Es urgente para el equipo legal?</h3><div class="dos"><button data-u="1">Sí, hoy mismo</button><button data-u="0">No, cita normal</button></div>';
    $$('[data-u]', ops).forEach(b => b.onclick = () => { max += 2; const u = (b.dataset.u === '1') === c.urgente; if (u) pts += 2; cierre(ok, dada, u); });
  };
  const cierre = (ok, dada, u) => {
    const por = Math.round(100 * pts / max); S.casos[c.id] = { p: por, d: dia() }; contar(); guardar();
    ops.innerHTML = `<div class="juicio ${ok ? 'v2' : 'v0'}"><b>${ok ? 'Clasificación correcta' : `Elegiste ${esc(nombreResp(c, dada))}`}: ${esc(nombreResp(c, c.resp))}.</b><br>${esc(c.porque)}</div>
      <div class="juicio ${u ? 'v2' : 'v0'}"><b>${c.urgente ? 'Sí es urgente.' : 'No es urgente.'}</b> ${u ? 'Lo viste bien.' : c.urgente ? 'Se pasa el mismo día.' : 'Puede ir a cita normal, con la nota completa.'}</div>
      <h3>Nota modelo para el equipo</h3><div class="panel">${esc(c.nota)}</div>${fuenteHtml(c.f)}<p>Resultado: <b>${por} %</b></p><div class="pie"><button class="primario ancho" id="sig">Continuar</button></div>`;
    $('#sig').onclick = () => avanzar(por >= 70);
  };
  paso();
}

/* ---------- Hoy ---------- */
function verHoy() {
  const ve = vencidas(TARJETAS).length, r = racha(), h = S.dias[dia()] || 0;
  vista.innerHTML = `<div class="letrero"><h1>Sesión de ${S.ajustes.min} minutos</h1><p>${ve ? `Tienes ${ve} ${ve === 1 ? 'tarjeta' : 'tarjetas'} por repasar.` : h ? 'Repasos al día. Puedes ver contenido nuevo.' : `${S.ajustes.min === 5 ? 'Tarjetas y mapa' : 'Tarjetas, mapa y un caso'}. Todo funciona sin internet.`}</p>
      <div class="chips" role="group" aria-label="Duración">${[5, 10, 15].map(m => `<button data-m="${m}" aria-pressed="${m === S.ajustes.min}">${m} min</button>`).join('')}</div><button id="ir" class="ancho">Empezar</button></div>
    ${r ? `<p style="margin-top:1rem"><b>${r} ${r === 1 ? 'día' : 'días seguidos'}</b> <span class="suave">y ${h} respuestas hoy</span></p>` : ''}
    <h2>Practicar por tema</h2><div class="lista">${Object.entries(MAZOS).map(([k, m]) => { const l = delMazo(k); return `<a href="#mazo/${k}"><span><b>${m.nombre}</b><span class="suave chico">${m.que}</span></span><span class="num">${sabidas(l)} de ${l.length}</span></a>`; }).join('')}<a href="#escuchar"><span><b>Escuchar</b><span class="suave chico">Repaso en voz alta, sin mirar</span></span><span class="num"></span></a></div>
    <p class="suave chico">El número indica las que ya dominas: las que no necesitas repasar en una semana.</p>`;
  $$('[data-m]').forEach(b => b.onclick = () => { S.ajustes.min = +b.dataset.m; guardar(); verHoy(); });
  $('#ir').onclick = sesionDelDia;
}
function verMazo(k) {
  const m = MAZOS[k], l = delMazo(k); if (!m) return verHoy();
  const v = vencidas(l), n = nuevas(l);
  vista.innerHTML = `<p><a href="#hoy">Hoy</a></p><h1>${m.nombre}</h1><p class="suave">${v.length} por repasar y ${n.length} nuevas, de ${l.length}.</p><button class="primario ancho" id="ir">Practicar 12</button>
    <h2>Todas</h2><div class="lista">${l.map(t => `<button data-t="${esc(t.id)}"><span><b>${esc(t.frente)}</b><span class="suave chico">${esc(t.clave)}</span></span></button>`).join('')}</div>`;
  $('#ir').onclick = () => { const x = [...v, ...n]; const resto = l.filter(t => !x.includes(t)); iniciar([...x, ...mezclar(resto)].slice(0, 12).map(t => ({ tipo: 'tarjeta', id: t.id })), m.nombre); };
  $$('[data-t]').forEach(b => b.onclick = () => iniciar([{ tipo: 'tarjeta', id: b.dataset.t }], m.nombre));
}

/* ---------- Consulta ---------- */
let busca = '';
function verConsulta() {
  vista.innerHTML = `<h1>Consulta</h1><p><input type="search" id="q" placeholder="I-360, MTR, fianza, Oregón…" aria-label="Buscar" value="${esc(busca)}"></p><div id="res"></div>`;
  const pinta = () => {
    const q = plano(busca.trim()), sq = q.replace(/[^a-z0-9]/g, ''), res = $('#res');
    const grupo = (t, h) => h.length ? `<h2>${t}</h2><div class="lista">${h.join('')}</div>` : '';
    const pro = p => `<a href="#proceso/${p.id}"><span><b>${esc(p.nombre)}</b><span class="suave chico">${esc(p.en)}</span></span></a>`;
    const tar = t => `<button data-t="${esc(t.id)}"><span><b>${esc(t.frente)}</b><span class="suave chico">${esc(t.clave)}</span></span></button>`;
    if (!q) res.innerHTML = grupo('Servicios principales', PROCESOS.filter(p => p.nivel === 'fondo').map(pro)) + grupo('Otros procesos, para reconocerlos', PROCESOS.filter(p => p.nivel !== 'fondo').map(pro));
    else {
      const ta = TARJETAS.filter(t => plano([t.frente, t.clave, ...(t.mas || [])].join(' ').replace(/<[^>]+>/g, '')).includes(q) || (sq.length > 1 && plano(t.frente).replace(/[^a-z0-9]/g, '').startsWith(sq)));
      ta.sort((a, b) => (plano(b.frente).replace(/[^a-z0-9]/g, '') === sq) - (plano(a.frente).replace(/[^a-z0-9]/g, '') === sq));
      const pr = PROCESOS.filter(p => plano([p.nombre, p.en, p.resumen, ...p.forms].join(' ')).includes(q));
      res.innerHTML = Object.entries(MAZOS).filter(([k]) => k === 'formularios' || k === 'siglas').map(([k, m]) => grupo(m.nombre, ta.filter(t => t.mazo === k).map(tar))).join('') + grupo('Procesos', pr.map(pro)) + Object.entries(MAZOS).filter(([k]) => !['formularios', 'siglas'].includes(k)).map(([k, m]) => grupo(k === 'conceptos' ? 'Preguntas' : m.nombre, ta.filter(t => t.mazo === k).map(tar))).join('') || '<p>Sin resultados. Prueba con otra palabra o con el número del formulario.</p>';
    }
    $$('[data-t]', res).forEach(b => b.onclick = () => iniciar([{ tipo: 'tarjeta', id: b.dataset.t }], 'Consulta'));
  };
  $('#q').oninput = ev => { busca = ev.target.value; pinta(); };
  pinta();
}
function verProceso(id) {
  const p = POR_PROCESO[id]; if (!p) return verConsulta();
  const ul = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  vista.innerHTML = `<p><a href="#consulta">Consulta</a></p><h1>${esc(p.nombre)}</h1><p class="suave"><span lang="en">${esc(p.en)}</span>. ${esc(p.agencia)}.</p>
    <p>${esc(p.resumen)}</p><h2>Cómo explicarlo</h2><div class="panel">${esc(p.frase)}</div>
    ${p.quien ? `<h2>Quién podría aplicar</h2>${ul(p.quien)}` : ''}<h2>Qué preguntar</h2>${ul(p.preguntas)}
    <h2>Alertas</h2><div class="urgente">${ul(p.alertas)}</div>${p.novedad ? `<h2>Cambio reciente</h2><p>${esc(p.novedad)}</p>` : ''}
    ${p.confunde ? `<h2>No confundir</h2><p>${esc(p.confunde)}</p>` : ''}
    <h2>Formularios</h2><div class="fila">${p.forms.map(f => POR_ID['f-' + f] ? `<button data-t="f-${esc(f)}">${esc(f)}</button>` : `<span class="panel">${esc(f)}</span>`).join('')}</div>${fuenteHtml(p.f)}`;
  $$('[data-t]').forEach(b => b.onclick = () => iniciar([{ tipo: 'tarjeta', id: b.dataset.t }], p.nombre));
}

/* ---------- Escuchar ---------- */
let oyendo = 0;
function verEscuchar() {
  const corrida = ++oyendo; let luz = null, activo = false;
  vista.innerHTML = `<p><a href="#hoy">Hoy</a></p><h1>Escuchar</h1><p class="suave">Oyes la pregunta, tienes cuatro segundos para responder en tu mente y luego oyes la respuesta. La pantalla debe quedarse encendida: baja el brillo.</p>
    <p><label for="mz">Tema</label><select id="mz">${Object.entries(MAZOS).map(([k, m]) => `<option value="${k}">${m.nombre}</option>`).join('')}</select></p><div class="tarjeta" style="min-height:9rem"><div class="frente" id="txt">Listo para empezar</div><p id="txt2"></p></div><button class="primario ancho" id="ya">Empezar</button>`;
  if (!voz.hay) { $('#txt').textContent = 'Este navegador no tiene voz.'; $('#ya').disabled = true; return; }
  const parar = () => { activo = false; callar(); luz?.release?.().catch(() => {}); luz = null; if ($('#ya')) $('#ya').textContent = 'Empezar'; };
  $('#ya').onclick = async () => {
    if (activo) return parar();
    activo = true; $('#ya').textContent = 'Detener';
    try { luz = await navigator.wakeLock?.request('screen'); } catch { /* sin bloqueo de pantalla */ }
    const l = delMazo($('#mz').value);
    for (const t of [...vencidas(l), ...mezclar(l.filter(x => !(S.srs[x.id]?.d <= dia())))]) {
      const sigue = () => activo && corrida === oyendo && $('#txt');
      if (!sigue()) break;
      $('#txt').textContent = t.frente; $('#txt2').textContent = '';
      const c = t.voz.indexOf(null);
      for (const v of t.voz.slice(0, c)) await decir(...v);
      await pausa(4000); if (!sigue()) break;
      $('#txt2').textContent = t.clave;
      for (const v of t.voz.slice(c + 1)) { if (!sigue()) break; await decir(...v); }
      await pausa(1200);
    }
    if (corrida === oyendo) parar();
  };
}

/* ---------- Más: guion, lugares y ajustes ---------- */
function verMas() {
  const p = S.paquete;
  vista.innerHTML = `<h1>Más</h1><div class="lista" style="margin-top:1rem">${p ? `<a href="#guion"><span><b>Mi guion</b><span class="suave chico">Español e inglés</span></span></a><a href="#lugares"><span><b>Mis lugares</b><span class="suave chico">${lugares().length} lugares</span></span></a>` : ''}<a href="#escuchar"><span><b>Escuchar</b><span class="suave chico">Repaso en voz alta</span></span></a></div>
    <h2>Mi paquete privado</h2><div class="panel"><p>${p ? `Cargado: ${esc(p.titulo || 'paquete')}. Está solo en este teléfono.` : 'Carga tu archivo para ver tu guion y tus lugares. Se guarda solo en este teléfono.'}</p><input type="file" id="paq" accept=".json,application/json" aria-label="Cargar paquete privado">${p ? '<p><button id="quita">Quitar paquete</button></p>' : ''}</div>
    <h2>Ajustes</h2><p><label for="te">Colores</label><select id="te"><option value="auto">Como el teléfono</option><option value="claro">Claro</option><option value="oscuro">Oscuro</option></select></p>
    <p><label for="ve">Velocidad de la voz</label><select id="ve"><option value="0.85">Lenta</option><option value="1">Normal</option><option value="1.15">Rápida</option></select></p>
    <h2>Mi avance</h2><div class="fila"><button id="exp">Guardar copia</button><label class="boton">Recuperar copia<input type="file" id="imp" accept=".json,application/json" hidden></label><button id="borra">Borrar avance</button></div>
    <h2>Acerca de</h2><p class="chico suave">Proyecto personal de estudio. No es asesoría legal ni tiene relación con USCIS, EOIR u otra agencia. Las leyes cambian: confirma cada dato en su fuente. Contenido revisado el ${fechaEs(REVISADO)}. No guardes aquí datos de personas reales.</p>`;
  $('#te').value = S.ajustes.tema; $('#ve').value = String(S.ajustes.vel);
  $('#te').onchange = ev => { S.ajustes.tema = ev.target.value; guardar(); tema(); };
  $('#ve').onchange = ev => { S.ajustes.vel = +ev.target.value; guardar(); };
  const leer = async (inp, f) => { try { f(JSON.parse(await inp.files[0].text())); } catch { aviso('Ese archivo no se pudo leer. Elige el archivo .json correcto.'); } };
  $('#paq').onchange = ev => leer(ev.target, j => { if (!Array.isArray(j.guion) || !Array.isArray(j.lugares)) throw 0; S.paquete = j; guardar(); aviso('Paquete cargado.'); verMas(); });
  if ($('#quita')) $('#quita').onclick = () => { S.paquete = null; guardar(); verMas(); };
  $('#exp').onclick = () => { const { paquete, ...av } = S; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(av)], { type: 'application/json' })); a.download = `avance-${dia()}.json`; a.click(); };
  $('#imp').onchange = ev => leer(ev.target, j => { if (!j.srs) throw 0; S = { ...S, ...j, paquete: S.paquete, ajustes: { ...VACIO.ajustes, ...j.ajustes } }; guardar(); tema(); aviso('Avance recuperado.'); verMas(); });
  let seguro = false; $('#borra').onclick = ev => { if (!seguro) { seguro = true; ev.target.textContent = 'Toca otra vez para borrar'; return; } S = { ...structuredClone(VACIO), paquete: S.paquete, ajustes: S.ajustes }; guardar(); aviso('Avance borrado.'); verMas(); };
}
let idiomaGuion = 'es';
function verGuion() {
  if (!S.paquete) { location.hash = 'mas'; return; }
  vista.innerHTML = `<p><a href="#mas">Más</a></p><h1>Mi guion</h1><div class="chips"><button data-i="es" aria-pressed="${idiomaGuion === 'es'}">Español</button><button data-i="en" aria-pressed="${idiomaGuion === 'en'}">Inglés</button></div>
    <div class="guion">${S.paquete.guion.map(g => `<h2>${esc(g.titulo)}</h2>${g.nota ? `<p class="suave chico">${esc(g.nota)}</p>` : ''}<div class="panel" lang="${idiomaGuion}">${(g[idiomaGuion] || []).map(x => `<p>${esc(x)}</p>`).join('')}</div>`).join('')}</div>`;
  $$('[data-i]').forEach(b => b.onclick = () => { idiomaGuion = b.dataset.i; verGuion(); });
}
function verLugares() {
  if (!S.paquete) { location.hash = 'mas'; return; }
  vista.innerHTML = `<p><a href="#mas">Más</a></p><h1>Mis lugares</h1>${S.paquete.nota_lugares ? `<p class="suave">${esc(S.paquete.nota_lugares)}</p>` : ''}<div class="panel" style="margin-top:1rem">${lugares().map(ofHtml).join('')}</div><p><a class="boton ancho" href="#mapa">Ver en el mapa</a></p>`;
}

/* ---------- Rutas ---------- */
const RUTAS = { hoy: verHoy, casos: verCasos, mapa: verMapa, consulta: verConsulta, mas: verMas, sesion: verSesion, escuchar: verEscuchar, guion: verGuion, lugares: verLugares, mazo: verMazo, proceso: verProceso, caso: id => { ses = { pasos: [{ tipo: 'caso', id }], i: 0, bien: 0, hechas: 0, volver: '#casos' }; verSesion(); } };
const PADRE = { escuchar: 'hoy', mazo: 'hoy', proceso: 'consulta', guion: 'mas', lugares: 'mas' };
function ruta() {
  const [r, a] = location.hash.slice(1).split('/'); callar(); oyendo++;
  document.body.classList.remove('enfoque');
  if (r !== 'sesion' && r !== 'caso') ses = null;
  (RUTAS[r] || verHoy)(a && decodeURIComponent(a));
  const act = PADRE[r] || (RUTAS[r] ? r : 'hoy');
  $$('#nav a').forEach(x => x.hash === '#' + act ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  scrollTo(0, 0); vista.focus({ preventScroll: true });
}
addEventListener('hashchange', ruta);
tema(); ruta();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
