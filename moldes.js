/* Trazado del vestido lencero al bies.
   Unidades: centímetros. Origen: centro del cuerpo a la altura de la cintura.
   x crece hacia el costado, y crece hacia el ruedo (hacia arriba es negativo). */
(function (root) {
  'use strict';

  const ALTO_CADERA = 20;
  const REPARTO = 1; // el delantero es 1 cm más ancho por cuarto y la espalda 1 cm más angosta

  // Tabla de referencia. Cada marca usa la suya: la app permite editarla.
  const TALLES = {
    36: { busto: 80, cintura: 62, cadera: 88, lateral: 19 },
    38: { busto: 84, cintura: 66, cadera: 92, lateral: 19.2 },
    40: { busto: 88, cintura: 70, cadera: 96, lateral: 19.4 },
    42: { busto: 92, cintura: 74, cadera: 100, lateral: 19.6 },
    44: { busto: 96, cintura: 78, cadera: 104, lateral: 19.8 },
    46: { busto: 100, cintura: 82, cadera: 108, lateral: 20 },
    48: { busto: 106, cintura: 88, cadera: 114, lateral: 20.2 },
    50: { busto: 112, cintura: 94, cadera: 120, lateral: 20.4 }
  };

  const DISENO = {
    escote: 'volcado',      // v | recto | redondo | volcado
    profEscote: 9,          // cm desde la altura del bretel (en volcado: caída del drapeado)
    espalda: 'baja',        // recta | baja
    profEspalda: 16,
    breteles: 'rectos',     // rectos | cruzados
    calce: 'cuerpo',        // cuerpo | suelto
    cierre: 'sin',          // sin | lateral
    largo: 75,              // desde la cintura
    vuelo: 6,               // cm que se abre cada costado entre cadera y ruedo
    ruedo: 'recto',         // recto | diagonal | picos
    desnivel: 15,
    tajo: 'no',             // no | izquierdo | ambos
    altoTajo: 30,
    puntilla: 'no',         // no | escote | ruedo | ambos
    costuraDel: false,
    costuraEsp: false
  };

  const TELAS = {
    satenPoli: { nombre: 'Satén de poliéster', ancho: 150, aguja: 'Microtex 70/10', hilo: 'poliéster fino' },
    satenSeda: { nombre: 'Satén de seda', ancho: 140, aguja: 'Microtex 60/8', hilo: 'seda o poliéster extrafino' },
    crepeSaten: { nombre: 'Crepe satén', ancho: 150, aguja: 'Microtex 70/10', hilo: 'poliéster fino' },
    sedaAngosta: { nombre: 'Seda charmeuse angosta', ancho: 114, aguja: 'Microtex 60/8', hilo: 'seda o poliéster extrafino' }
  };

  const MARGEN = { escote: 0.7, sisa: 0.7, vista: 0.5, lateral: 1.5, ruedo: 1.5, centro: 0 };

  // ---------- geometría ----------
  const P = (x, y) => ({ x, y });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const largoDe = pts => pts.reduce((s, p, i) => (i ? s + dist(p, pts[i - 1]) : 0), 0);
  const espejo = pts => pts.map(p => P(-p.x, p.y));

  function rotar(p, c, ang) {
    const s = Math.sin(ang), k = Math.cos(ang), dx = p.x - c.x, dy = p.y - c.y;
    return P(c.x + dx * k - dy * s, c.y + dx * s + dy * k);
  }
  function bezier(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push(P(
        u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
        u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y));
    }
    return out;
  }
  function cruce(p, d, q, e) {
    const den = d.x * e.y - d.y * e.x;
    if (Math.abs(den) < 1e-9) return null;
    const t = ((q.x - p.x) * e.y - (q.y - p.y) * e.x) / den;
    return P(p.x + d.x * t, p.y + d.y * t);
  }
  function caja(pts) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of pts) {
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  }
  function adentro(p, pol) {
    let c = false;
    for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
      const a = pol[i], b = pol[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  }

  /* Agrega a cada borde su propio margen de costura.
     bordes: [{tag, pts}] encadenados, en sentido horario visto en pantalla. */
  function conMargen(bordes, margen) {
    const seg = [];
    for (const b of bordes) {
      for (let i = 1; i < b.pts.length; i++) {
        const a = b.pts[i - 1], c = b.pts[i], l = dist(a, c);
        if (l < 1e-4) continue;
        const d = P((c.x - a.x) / l, (c.y - a.y) / l), m = margen[b.tag];
        seg.push({ d, m, a: P(a.x + d.y * m, a.y - d.x * m), b: P(c.x + d.y * m, c.y - d.x * m), v: c });
      }
    }
    const out = [];
    for (let i = 0; i < seg.length; i++) {
      const s = seg[i], n = seg[(i + 1) % seg.length];
      const giro = s.d.x * n.d.y - s.d.y * n.d.x;
      if (Math.abs(giro) < 0.02 && s.d.x * n.d.x + s.d.y * n.d.y > 0) {
        out.push(s.b);
        if (Math.abs(s.m - n.m) > 1e-6) out.push(n.a);
        continue;
      }
      const q = cruce(s.a, s.d, n.a, n.d);
      if (q && dist(q, s.v) <= Math.max(s.m, n.m, 0.3) * 3.2) out.push(q);
      else { out.push(s.b); out.push(n.a); }
    }
    return sinRulos(out);
  }

  /* En un vértice hacia adentro (la punta de una V) el margen puede cruzarse consigo
     mismo unos milímetros: se corta en el punto de cruce. */
  function sinRulos(pts) {
    const k = pts.length >> 1, r = pts.slice(k).concat(pts.slice(0, k));
    for (let i = 0; i < r.length - 3; i++) {
      for (let j = Math.min(i + 12, r.length - 2); j >= i + 2; j--) {
        const a = r[i], b = r[i + 1], c = r[j], e = r[j + 1];
        const d1 = P(b.x - a.x, b.y - a.y), d2 = P(e.x - c.x, e.y - c.y), den = d1.x * d2.y - d1.y * d2.x;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((c.x - a.x) * d2.y - (c.y - a.y) * d2.x) / den, u = ((c.x - a.x) * d1.y - (c.y - a.y) * d1.x) / den;
        if (t > 0 && t < 1 && u > 0 && u < 1) { r.splice(i + 1, j - i, P(a.x + d1.x * t, a.y + d1.y * t)); break; }
      }
    }
    return r;
  }

  // ---------- medidas ----------
  function medidasDe(t) {
    const k = (t.busto - 88) / 4; // pasos de talle respecto del 40
    return {
      ...t,
      apiceX: 9.2 + 0.3 * k,
      apiceY: -(t.lateral - 2.2),
      copa: 9.3 + 0.35 * k,
      pinza: Math.max(2, 3 + 0.3 * k)
    };
  }

  function contorno(m, d) {
    const h = d.calce === 'suelto' ? 6 : 2;
    const busto = m.busto + h;
    const cadera = m.cadera + h;
    // Sin cierre, la cintura estirada al bies (un 12 %) tiene que pasar por el busto.
    let cintura = d.cierre === 'sin' ? Math.max(m.cintura + 6, (m.busto + 4) / 1.12) : m.cintura + 4;
    if (d.calce === 'suelto') cintura += 4;
    cintura = Math.min(cintura, busto, cadera);
    return { busto, cintura, cadera };
  }

  /* Ancho del costado (cuarto de prenda) como función de y. La misma curva
     sirve para delantero y espalda, así los costados miden exactamente igual. */
  function curvaCostado(m, d) {
    const g = contorno(m, d);
    const y0 = -m.lateral, b = g.busto / 4, w = g.cintura / 4, c = g.cadera / 4;
    const pend = d.vuelo / Math.max(20, d.largo - ALTO_CADERA);
    const her = (y, ya, yb, xa, xb, ma, mb) => {
      const L = yb - ya, t = (y - ya) / L, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * xa + (t3 - 2 * t2 + t) * L * ma + (3 * t2 - 2 * t3) * xb + (t3 - t2) * L * mb;
    };
    const mBusto = (w - b) / m.lateral;
    const mCad = Math.min(pend, 3 * (c - w) / ALTO_CADERA);
    return {
      pend,
      x: y => y <= 0 ? her(y, y0, 0, b, w, mBusto, 0)
        : y <= ALTO_CADERA ? her(y, 0, ALTO_CADERA, w, c, 0, mCad)
          : c + pend * (y - ALTO_CADERA)
    };
  }

  function largos(d, lado) {
    let costado = d.largo, centro = d.largo;
    if (d.ruedo === 'diagonal') costado += (lado === 'izq' ? 1 : -1) * d.desnivel / 2;
    if (d.ruedo === 'picos') { costado += d.desnivel / 2; centro -= d.desnivel / 2; }
    return { costado: Math.max(ALTO_CADERA + 8, costado), centro: Math.max(ALTO_CADERA + 6, centro) };
  }

  // ---------- medio panel ----------
  function medio(m, d, cual, lado) {
    const del = cual === 'delantero';
    const off = del ? REPARTO : -REPARTO;
    const cur = curvaCostado(m, d);
    const X = y => cur.x(y) + off;
    const yAxila = -m.lateral;
    const L = largos(d, lado);
    const inc = Math.hypot(1, cur.pend);
    const yFin = ALTO_CADERA + (L.costado - ALTO_CADERA) / inc;
    const fin = P(X(yFin), yFin);

    const costado = (a, b) => {
      const n = Math.max(2, Math.ceil(Math.abs(b - a) / 1.5)), out = [];
      for (let i = 0; i <= n; i++) { const y = a + (b - a) * i / n; out.push(P(X(y), y)); }
      return out;
    };

    const axila = P(X(yAxila), yAxila);
    const extra = {};
    let bordes = [];
    let lateral, piquetes;
    const sisaDe = (s, p) => bezier(s, P(s.x + 0.1 * (p.x - s.x), s.y + 0.6 * (p.y - s.y)),
      P(s.x + 0.5 * (p.x - s.x), p.y), p);

    if (del && d.escote === 'volcado') {
      // La pinza queda dentro del drapeado: se abre el molde girando la sisa desde la axila.
      const s0 = P(m.apiceX + 0.4, m.apiceY - m.copa);
      const caida = d.profEscote;
      const meta = Math.hypot(s0.x, caida * 1.08);
      const sisa0 = sisaDe(s0, axila);
      let lo = 0, hi = 1.15;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (rotar(s0, axila, mid).x < meta) lo = mid; else hi = mid;
      }
      const sisa = sisa0.map(p => rotar(p, axila, lo));
      const s = sisa[0];
      const vista = 6;
      const lateralVista = [];
      for (const p of sisa) { if (p.y - s.y > vista) break; lateralVista.push(P(p.x, 2 * s.y - p.y)); }
      lateralVista.reverse();
      const alto = lateralVista[0].y;
      bordes.push({ tag: 'vista', pts: [P(0, alto), lateralVista[0]] });
      bordes.push({ tag: 'sisa', pts: lateralVista });
      bordes.push({ tag: 'sisa', pts: sisa });
      extra.dobleces = [[P(0, s.y), s]];
      extra.bretel = s;
      extra.medidaEscote = s.x;
      extra.medidaSisa = largoDe(sisa);
      lateral = costado(yAxila, yFin);
    } else if (del) {
      // Pinza de busto al costado: la parte de arriba gira alrededor del ápice.
      const ap = P(m.apiceX, m.apiceY);
      const yP = m.apiceY + 4.2;
      const pie = P(X(yP), yP);
      const ang = -2 * Math.asin(m.pinza / 2 / dist(ap, pie));
      const gira = p => rotar(p, ap, ang);
      const s = gira(P(m.apiceX + 1.6, m.apiceY - m.copa));
      const ax = gira(axila);
      const sisa = sisaDe(s, ax);
      const pieAlto = gira(pie);
      const medioP = P((pie.x + pieAlto.x) / 2, (pie.y + pieAlto.y) / 2);
      const l = dist(ap, medioP), eje = P((medioP.x - ap.x) / l, (medioP.y - ap.y) / l);
      const punta = P(ap.x + eje.x * 2.5, ap.y + eje.y * 2.5);
      // Tapa de la pinza, para que al cerrarla hacia abajo quede tela en la costura.
      const pend = P(X(yP + 0.5) - pie.x, 0.5);
      const pata = P(pie.x - punta.x, pie.y - punta.y), lp = Math.hypot(pata.x, pata.y);
      const u = P(pata.x / lp, pata.y / lp), dot = pend.x * u.x + pend.y * u.y;
      const refl = P(2 * dot * u.x - pend.x, 2 * dot * u.y - pend.y);
      let tapa = cruce(pie, refl, punta, eje) || medioP;
      if (dist(tapa, medioP) > 3) tapa = medioP;
      const yV = d.escote === 'recto' ? s.y + Math.min(4, d.profEscote * 0.25) : s.y + d.profEscote;
      const v = P(0, yV);
      let esc;
      if (d.escote === 'v') esc = bezier(v, P(s.x * 0.36, yV + (s.y - yV) * 0.28), P(s.x * 0.74, yV + (s.y - yV) * 0.66), s);
      else if (d.escote === 'recto') esc = bezier(v, P(s.x * 0.5, yV), P(s.x * 0.8, yV + (s.y - yV) * 0.6), s);
      else esc = bezier(v, P(s.x * 0.72, yV), P(s.x * 0.98, yV + (s.y - yV) * 0.45), s);
      bordes.push({ tag: 'escote', pts: esc });
      bordes.push({ tag: 'sisa', pts: sisa });
      const arriba = costado(yAxila, yP).map(gira);
      const abajo = costado(yP, yFin);
      lateral = [...arriba, tapa, ...abajo];
      extra.pinza = { patas: [pieAlto, punta, pie], eje: [punta, tapa], apice: ap };
      extra.bretel = s;
      extra.medidaEscote = largoDe(esc);
      extra.medidaSisa = largoDe(sisa);
      extra.largoCostado = largoDe(arriba) + largoDe(abajo);
    } else {
      const s = P(m.apiceX - 1, yAxila - 1.6);
      const prof = d.espalda === 'recta' ? 0.8 : d.profEspalda;
      const yC = s.y + prof;
      const esc = d.espalda === 'recta'
        ? bezier(P(0, yC), P(s.x * 0.5, yC), P(s.x * 0.8, s.y + 0.2), s)
        : bezier(P(0, yC), P(s.x * 0.62, yC), P(s.x * 0.92, yC - prof * 0.5), s);
      const sisa = bezier(s, P(s.x + (axila.x - s.x) * 0.3, s.y + 0.9), P(s.x + (axila.x - s.x) * 0.7, axila.y), axila, 14);
      bordes.push({ tag: 'escote', pts: esc });
      bordes.push({ tag: 'sisa', pts: sisa });
      extra.bretel = s;
      extra.medidaEscote = largoDe(esc);
      extra.medidaSisa = largoDe(sisa);
      lateral = costado(yAxila, yFin);
    }
    if (extra.largoCostado == null) extra.largoCostado = largoDe(lateral);
    bordes.push({ tag: 'lateral', pts: lateral });

    // Ruedo: sale en escuadra del costado y llega al centro con la inclinación del diseño.
    const c = P(0, L.centro);
    const normal = P(-1 / inc, cur.pend / inc);
    const a = fin.x / 3;
    let hem;
    if (d.ruedo === 'recto') hem = bezier(fin, P(fin.x + normal.x * a, fin.y + normal.y * a), P(a, c.y), c);
    else if (d.ruedo === 'diagonal') {
      const k = (fin.y - c.y) / fin.x;
      hem = bezier(fin, P(fin.x * 2 / 3, c.y + k * fin.x * 2 / 3 + 0.4), P(a, c.y + k * a), c);
    } else hem = bezier(fin, P(fin.x * 0.7, fin.y - (fin.y - c.y) * 0.45), P(a, c.y), c);
    bordes.push({ tag: 'ruedo', pts: hem });
    extra.medidaRuedo = largoDe(hem);

    piquetes = [[0, 'cintura'], [ALTO_CADERA, 'cadera']].map(([y, n]) => ({ p: P(X(y), y), n }));
    const conTajo = d.tajo === 'ambos' || (d.tajo === 'izquierdo' && lado === 'izq');
    if (conTajo) {
      const y = Math.max(8, yFin - d.altoTajo / inc);
      piquetes.push({ p: P(X(y), y), n: 'tajo' });
    }
    return { bordes, ...extra, piquetes, centroAlto: bordes[0].pts[0], centroBajo: c, X, yFin };
  }

  // ---------- pieza ----------
  const invertir = bordes => bordes.slice().reverse()
    .map(b => ({ tag: b.tag, pts: espejo(b.pts).reverse() }));

  function pieza(m, d, cual, modo) {
    // modo: 'medio' (se calca en espejo), 'entera', 'mitad' (con costura al centro), 'mitad2' (la otra mitad)
    // Con el derecho de la tela a la vista, el lado izquierdo del cuerpo queda a la derecha
    // del dibujo en el delantero y a la izquierda en la espalda.
    const aqui = cual === 'delantero' ? 'izq' : 'der', alla = aqui === 'izq' ? 'der' : 'izq';
    const lado = modo === 'mitad2' ? alla : modo === 'entera' || d.ruedo === 'diagonal' ? aqui : 'izq';
    const h = medio(m, d, cual, lado);
    const partes = [h];
    let bordes = h.bordes.slice();
    const margen = { ...MARGEN };
    if (modo === 'entera') {
      const z = medio(m, d, cual, alla);
      partes.push(z);
      bordes = bordes.concat(invertir(z.bordes));
    } else {
      bordes.push({ tag: 'centro', pts: [h.centroBajo, h.centroAlto] });
      if (modo !== 'medio') margen.centro = 1.5;
    }
    const corte = conMargen(bordes, margen);
    const costura = [];
    for (const b of bordes) for (const p of b.pts) {
      if (!costura.length || dist(costura[costura.length - 1], p) > 1e-4) costura.push(p);
    }
    const doble = [], pinzas = [], marcas = [];
    partes.forEach((q, i) => {
      const f = i ? espejo : (x => x);
      (q.dobleces || []).forEach(l => doble.push(f(l)));
      if (q.pinza) { pinzas.push(f(q.pinza.patas)); doble.push(f(q.pinza.eje)); }
      q.piquetes.forEach(k => {
        const s = i ? -1 : 1;
        marcas.push({ linea: [P(s * (k.p.x - 0.4), k.p.y), P(s * (k.p.x + MARGEN.lateral), k.p.y)], n: k.n, p: P(s * k.p.x, k.p.y), s });
      });
      marcas.push({ punto: f([q.bretel])[0], n: 'bretel', s: i ? -1 : 1 });
    });
    const cx = modo === 'entera' ? 0 : h.X(30) * 0.5;
    const hl = Math.min(12, h.X(30) * 0.36);
    const hilo = [P(cx - hl, 34 + hl), P(cx + hl, 34 - hl)];
    return { cual, modo, bordes, corte, costura, doble, pinzas, marcas, hilo, medio: h, centro: [h.centroAlto, h.centroBajo] };
  }

  function modosDe(d, cual) {
    const cost = cual === 'delantero' ? d.costuraDel && d.escote !== 'volcado' : d.costuraEsp;
    if (cost) return d.ruedo === 'diagonal' ? ['mitad', 'mitad2'] : ['mitad'];
    return d.ruedo === 'diagonal' ? ['entera'] : ['medio'];
  }

  function trazar(talla, d) {
    const m = medidasDe(talla);
    const piezas = [];
    for (const cual of ['delantero', 'espalda']) {
      for (const modo of modosDe(d, cual)) {
        const p = pieza(m, d, cual, modo);
        const base = cual === 'delantero' ? 'Delantero' : 'Espalda';
        p.id = cual + '-' + modo;
        p.nombre = d.ruedo !== 'diagonal' || modo === 'entera' ? base
          : cual === 'delantero' ? base + (modo === 'mitad' ? ' izquierdo' : ' derecho')
            : base + (modo === 'mitad' ? ' derecha' : ' izquierda');
        p.corta = modo === 'medio' ? 'Cortar 1 entera: calcar y repetir en espejo desde el centro'
          : modo === 'entera' ? 'Cortar 1, con el derecho de la tela hacia arriba'
            : modo === 'mitad2' ? 'Cortar 1 con el molde dado vuelta (lo impreso hacia abajo)'
              : d.ruedo === 'diagonal' ? 'Cortar 1, con el derecho de la tela hacia arriba' : 'Cortar 2 en espejo';
        piezas.push(p);
      }
    }
    return { m, piezas, contorno: contorno(m, d) };
  }

  // ---------- resumen y control ----------
  function resumen(talla, d) {
    const m = medidasDe(talla);
    const DI = medio(m, d, 'delantero', 'izq'), DD = medio(m, d, 'delantero', 'der');
    const EI = medio(m, d, 'espalda', 'izq'), ED = medio(m, d, 'espalda', 'der');
    const volcado = d.escote === 'volcado';
    const escote = (volcado ? 0 : 2 * DD.medidaEscote) + 2 * ED.medidaEscote;
    const sisas = 2 * (DD.medidaSisa + ED.medidaSisa);
    const ruedo = DI.medidaRuedo + DD.medidaRuedo + EI.medidaRuedo + ED.medidaRuedo;
    const bretel = Math.round(27 + 1.2 * (m.busto - 88) / 4 - m.copa + (41 - m.lateral - 1.6) + 8 + (d.breteles === 'cruzados' ? 5 : 0));
    const enc = d.puntilla;
    return {
      costadoDel: DI.largoCostado, costadoEsp: EI.largoCostado,
      costadoDelD: DD.largoCostado, costadoEspD: ED.largoCostado,
      vivo: escote + sisas, ruedo, bretel,
      puntilla: (enc === 'escote' || enc === 'ambos' ? (volcado ? 2 * ED.medidaEscote : escote) : 0) + (enc === 'ruedo' || enc === 'ambos' ? ruedo : 0)
    };
  }

  // ---------- tela ----------
  function piezasDeTela(talla, d) {
    const m = medidasDe(talla), out = [];
    for (const cual of ['delantero', 'espalda']) {
      const modos = modosDe(d, cual), nom = cual === 'delantero' ? 'Delantero' : 'Espalda';
      if (modos[0] === 'mitad') {
        const a = pieza(m, d, cual, 'mitad').corte;
        const b = espejo(pieza(m, d, cual, modos[1] || 'mitad').corte);
        out.push({ nombre: nom, pts: a, giros: [1] }, { nombre: nom, pts: b, giros: [-1] });
      } else out.push({ nombre: nom, pts: pieza(m, d, cual, 'entera').corte, giros: [1, -1] });
    }
    return out;
  }

  /* Acomoda las piezas a 45° del hilo sobre la tela abierta en una sola capa,
     todas con la parte de arriba hacia el mismo lado para que el brillo no cambie. */
  function tizada(talla, d, ancho) {
    const util = ancho - 2, piezas = piezasDeTela(talla, d);
    const variantes = piezas.map(z => z.giros.map(g => {
      const r = z.pts.map(p => rotar(p, P(0, 0), g * Math.PI / 4)), c = caja(r);
      const pts = r.map(p => P(p.x - c.x0, p.y - c.y0)), n = Math.ceil(c.w) + 1;
      const top = new Array(n).fill(Infinity), bot = new Array(n).fill(-Infinity);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], k = Math.max(1, Math.ceil(dist(a, b) * 3));
        for (let j = 0; j <= k; j++) {
          const x = a.x + (b.x - a.x) * j / k, y = a.y + (b.y - a.y) * j / k, q = Math.floor(x);
          top[q] = Math.min(top[q], y); bot[q] = Math.max(bot[q], y);
        }
      }
      return { nombre: z.nombre, pts, w: c.w, h: c.h, top, bot };
    }));
    const necesario = Math.max(...variantes.map(v => Math.min(...v.map(q => q.w))));
    if (necesario > util) return { entra: false, necesario: Math.ceil(necesario + 2), piezas: [] };

    const orden = [];
    (function perm(r, u) {
      if (!r.length) { orden.push(u); return; }
      r.forEach((x, i) => perm(r.filter((_, j) => j !== i), u.concat(x)));
    })(variantes.map((_, i) => i), []);
    let mejor = null;
    for (const o of orden) {
      const cielo = new Array(Math.ceil(util) + 2).fill(0), puestas = [];
      let total = 0;
      for (const i of o) {
        let op = null;
        for (const v of variantes[i]) {
          for (let x = 0; x <= util - v.w; x += 2) {
            let y = 0;
            for (let c = 0; c < v.top.length; c++) if (v.top[c] < Infinity) y = Math.max(y, cielo[x + c] - v.top[c] + (cielo[x + c] ? 1 : 0));
            if (!op || y + v.h < op.y + op.v.h) op = { v, x, y };
          }
        }
        for (let c = 0; c < op.v.bot.length; c++) if (op.v.bot[c] > -Infinity) cielo[op.x + c] = Math.max(cielo[op.x + c], op.y + op.v.bot[c]);
        puestas.push({ nombre: op.v.nombre, pts: op.v.pts.map(p => P(p.x + op.x + 1, p.y + op.y)) });
        total = Math.max(total, op.y + op.v.h);
      }
      if (!mejor || total < mejor.largo) mejor = { largo: total, piezas: puestas };
    }
    return { entra: true, necesario: Math.ceil(necesario + 2), piezas: mejor.piezas, largo: mejor.largo, comprar: Math.ceil(mejor.largo * 1.08 / 10) / 10 };
  }

  // ---------- hojas A4 ----------
  const HOJA = { w: 19, h: 27.7, borde: 1 };
  function hojas(corte, otros) {
    const todo = otros && otros.length ? corte.concat(...otros) : corte;
    const c = caja(todo), pad = 0.5;
    const cols = Math.ceil((c.w + 2 * pad) / HOJA.w), filas = Math.ceil((c.h + 2 * pad) / HOJA.h);
    const x0 = (c.x0 + c.x1) / 2 - cols * HOJA.w / 2;
    const y0 = c.y0 - pad;
    const pols = [corte, ...(otros || [])], lista = [];
    for (let f = 0; f < filas; f++) for (let k = 0; k < cols; k++) {
      const x = x0 + k * HOJA.w, y = y0 + f * HOJA.h;
      let usa = false;
      for (const pol of pols) {
        if (usa) break;
        for (let i = 0; i < pol.length && !usa; i++) {
          const a = pol[i], b = pol[(i + 1) % pol.length], n = Math.max(1, Math.ceil(dist(a, b)));
          for (let j = 0; j < n; j++) {
            const px = a.x + (b.x - a.x) * j / n, py = a.y + (b.y - a.y) * j / n;
            if (px >= x && px <= x + HOJA.w && py >= y && py <= y + HOJA.h) { usa = true; break; }
          }
        }
        if (!usa && adentro(P(x + HOJA.w / 2, y + HOJA.h / 2), pol)) usa = true;
      }
      if (usa) lista.push({ f, k, x, y, cod: String.fromCharCode(65 + f) + (k + 1) });
    }
    return { cols, filas, x0, y0, lista };
  }

  function pasos(d, tela) {
    const v = d.escote === 'volcado', s = [];
    s.push('Lavá o vaporizá la tela antes de cortar. Apoyala en una sola capa, sobre papel de seda, y cortá con alfileres finos dentro del margen.');
    s.push('Cortá primero un prototipo en una tela barata de peso parecido y corregí sobre ese prototipo.');
    s.push('Pasá una costura de sostén a 0,5 cm en escotes y sisas apenas cortes: al bies se estiran solos.');
    if (d.costuraDel && !v) s.push('Uní el centro del delantero con costura francesa.');
    if (d.costuraEsp) s.push('Uní el centro de la espalda con costura francesa.');
    if (!v) s.push('Cosé las pinzas de busto y planchalas hacia abajo, con un paño encima.');
    if (v) s.push('Doblá la vista del escote volcado hacia adentro por la línea marcada. No la planches con filo: el borde tiene que caer redondo.');
    s.push('Armá los breteles con tiras al bies de 3 cm de ancho y prendelos en los puntos marcados.');
    s.push('Terminá ' + (v ? 'el escote de la espalda y las sisas' : 'los escotes y las sisas') + ' con vivo al bies de 3 cm, dejando los breteles tomados adentro.');
    if (d.puntilla === 'escote' || d.puntilla === 'ambos') s.push('Aplicá la puntilla del escote con zigzag chico y recortá la tela de atrás.');
    s.push('Uní los costados con costura francesa (0,6 cm del derecho y 0,9 cm del revés), estirando apenas la tela'
      + (d.cierre === 'lateral' ? '. En el costado izquierdo hacé costura común y poné un cierre invisible de 35 cm desde la axila' : '')
      + (d.tajo !== 'no' ? '. Frená en el piquete del tajo y terminá sus bordes con dobladillo angosto' : '') + '.');
    s.push('Colgá el vestido 24 a 48 horas en percha o maniquí: el bies baja y el ruedo se deforma. Después emparejalo midiendo desde el piso.');
    s.push('Hacé el ruedo enrollado de 0,5 cm' + (d.puntilla === 'ruedo' || d.puntilla === 'ambos' ? ' y aplicá la puntilla' : '') + '.');
    s.push('Aguja ' + tela.aguja + ', hilo de ' + tela.hilo + ', puntada de 2 mm.');
    return s;
  }

  const api = { TALLES, DISENO, TELAS, HOJA, ALTO_CADERA, MARGEN, medidasDe, contorno, medio, pieza, trazar, resumen, tizada, hojas, pasos, caja, adentro, largoDe, dist, rotar, curvaCostado };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Moldes = api;
})(typeof self !== 'undefined' ? self : globalThis);
