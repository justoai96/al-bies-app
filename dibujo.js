/* Dibujos en SVG: el vestido puesto en el figurín, los moldes y la tizada. */
(function (root) {
  'use strict';
  const M = root.Moldes;
  const f = n => (Math.round(n * 100) / 100).toString();
  const ruta = (pts, cierra) => 'M' + pts.map(p => f(p.x) + ' ' + f(p.y)).join('L') + (cierra ? 'Z' : '');
  const KX = 0.585;

  function mezcla(hex, con, t) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(con.slice(1), 16);
    const c = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return '#' + [16, 8, 0].map(s => c(s).toString(16).padStart(2, '0')).join('');
  }

  // Figurín de ilustración de moda: línea de pincel, acuarela plana y papel a la vista.
  const TINTA = '#17141c', PAPEL = '#fffdfa', SOMBRA = '#f3dccf', ROJO = '#d0182f';
  // Recorre un trazado (M, L, Q, C) y devuelve puntos, ya pasados por la pose.
  function muestra(d, pose) {
    const o = []; let a;
    d.replace(/([MLQC])([^MLQCZ]*)/g, (_, k, r) => {
      const n = r.match(/-?[\d.]+/g).map(Number), p = [];
      for (let i = 0; i < n.length; i += 2) p.push({ x: n[i], y: n[i + 1] });
      if (p.length === 1) o.push(p[0]);
      else for (let i = 1; i <= 14; i++) {
        let q = [a, ...p];
        while (q.length > 1) q = q.slice(1).map((b, j) => ({ x: q[j].x + (b.x - q[j].x) * i / 14, y: q[j].y + (b.y - q[j].y) * i / 14 }));
        o.push(q[0]);
      }
      a = p[p.length - 1];
    });
    return o.map(pose);
  }
  // Curva suave que pasa por una lista de números x, y.
  function curva(n) {
    const p = [], o = [];
    for (let i = 0; i < n.length; i += 2) p.push({ x: n[i], y: n[i + 1] });
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      const g = (k, t) => b[k] + t * (c[k] - a[k]) / 2 + t * t * (a[k] - 2.5 * b[k] + 2 * c[k] - d[k] / 2) + t * t * t * (1.5 * (b[k] - c[k]) + (d[k] - a[k]) / 2);
      for (let j = 0; j < 8; j++) o.push({ x: g('x', j / 8), y: g('y', j / 8) });
    }
    return o.concat(p[p.length - 1]);
  }
  // Pincelada: engrosa y afina a lo largo del recorrido, con las puntas en fino.
  function pincel(p, w, color = TINTA, fase = 0) {
    const n = p.length - 1, A = [], B = [];
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, t = i / n;
      const e = w / 2 * (0.5 + 0.5 * Math.sin(t * 7 + fase) ** 2) * Math.min(1, t * 6 + 0.2, (1 - t) * 6 + 0.1);
      A.push({ x: q.x - (b.y - a.y) / l * e, y: q.y + (b.x - a.x) / l * e }); B.unshift({ x: q.x + (b.y - a.y) / l * e, y: q.y - (b.x - a.x) / l * e });
    });
    return `<path d="${ruta(A.concat(B), 1)}" fill="${color}"/>`;
  }

  function figurin(frente, pose) {
    const sg = frente ? 1 : -1, C = (n, libre) => curva(n).map(p => (libre ? { x: p.x * sg, y: p.y } : pose({ x: p.x * sg, y: p.y })));
    const mancha = (p, c) => `<path d="${ruta(p, 1)}" fill="${c}"/>`;
    const miembro = (a, b, libre) => { const p = C(a, libre), q = C(b, libre); return mancha(p.concat(q), PAPEL) + pincel(q.map(z => ({ x: z.x - sg * 0.7, y: z.y })), 1.7, SOMBRA) + pincel(p, 0.75) + pincel(q, 0.6, TINTA, 1); };
    const piernas = miembro([-14.6, 22, -14.8, 38, -13.4, 56, -11.6, 70, -11.5, 76, -12.2, 87, -9.8, 103, -7, 116, -7, 120], [-3.9, 120, -4, 114, -4.6, 100, -4.4, 87, -5.4, 76, -5.6, 70, -5.2, 58, -4, 44, -3.2, 28], 1)
      + miembro([-2.4, 28, 1.4, 44, 4.8, 58, 6.6, 70, 6.9, 76, 8.2, 88, 11.6, 102, 13.9, 114, 14.2, 118], [17.1, 117.5, 16.7, 113, 16.6, 102, 15.8, 88, 13.4, 76, 13, 70, 13.2, 56, 12.4, 40, 11, 24], 1);
    const zapatos = mancha(C([-7, 118, -7.6, 123, -9.2, 128, -8.6, 131, -6, 131, -3.8, 127, -3.1, 122, -3.9, 118], 1), PAPEL) + mancha(C([14, 117, 15, 122, 18, 127, 21.6, 128.6, 21.6, 126, 18.6, 121, 17.2, 117], 1), PAPEL)
      + mancha(C([-9, 125.4, -9.9, 129, -9.3, 132.2, -6.6, 132.4, -4, 128.6, -3.3, 124.6, -6, 126.4, -9, 125.4], 1), TINTA) + mancha(C([16.6, 124, 18.6, 127.8, 22, 130, 23.4, 129, 22.4, 126, 19.6, 121.6, 18.9, 123.8, 16.6, 124], 1), TINTA)
      + [[-7, 117, -7.6, 122, -9.2, 127.4], [-4, 117, -3.3, 121, -3.6, 126], [14.2, 116, 15, 121, 17.4, 125.4], [16.9, 115, 17.8, 119.6, 19.8, 122.6], [-7.4, 119.6, -5.4, 120.5, -3.4, 119.4], [-3.4, 119.5, -2.7, 124, -2.7, 131.6], [13.8, 118, 15.6, 118.8, 17.6, 117.2], [14, 118, 14.4, 122, 14, 129.4]].map(n => pincel(C(n, 1), 1.1)).join('');
    const brazos = miembro([-11, -42, -14.2, -40, -15.6, -35, -16.1, -27, -17, -17, -19.1, -8, -21.1, 2, -22.8, 12, -23.6, 17, -25, 21, -25, 25, -23.6, 30], [-23.6, 30, -22.4, 29, -21.8, 24, -20.8, 21, -21.4, 17, -20.4, 11, -18.6, 2, -16.4, -8, -14.6, -17, -13.2, -26]) + pincel(C([-23.4, 21, -24, 24, -23.6, 27.4]), 0.35)
      + miembro([11, -42, 14.2, -40, 16, -34, 18.3, -25, 22, -15, 26, -6.8, 25.4, -4.6, 19.6, -1.8, 8, 2], [8, -1, 16, -4, 21.8, -7.6, 18.4, -15, 15.2, -23, 13, -28]);
    const torso = mancha(C([-2.6, -56, -2.7, -48, -4.6, -44.6, -9, -43, -13.6, -41, -14, -36, -12.8, -28, -12.6, -18, -9, 0, -14, 20, 0, 30, 14, 20, 9, 0, 12.6, -18, 12.8, -28, 14, -36, 13.6, -41, 9, -43, 4.6, -44.6, 2.7, -48, 2.6, -56]), PAPEL)
      + (frente ? mancha(C([-2.6, -52, 0, -49, 2.6, -52, 2.7, -47, 0.8, -45, -2, -48.4, -2.6, -52]), SOMBRA) : '')
      + [[-2.6, -53, -2.7, -48, -4.6, -44.6, -9, -43, -14.6, -40], [14.6, -40, 9, -43, 4.6, -44.6, 2.7, -48, 2.6, -53]].map(n => pincel(C(n), 0.7)).join('')
      + (frente ? [[-1.4, -41.2, -4, -41.6, -8.6, -40.4], [1.4, -41.2, 4, -41.6, 8.6, -40.4]] : [[0, -40, 0.4, -26, 0, -8], [-7, -34, -5, -30, -5.4, -25], [7, -34, 5, -30, 5.4, -25]]).map(n => pincel(C(n), 0.4)).join('');
    const melena = frente
      ? [1.4, -64.8, -2.4, -63, -4, -59, -4.1, -54.6, -4.4, -50.4, -7, -50, -7.3, -55, -6.6, -61.4, -4.2, -66.2, 0, -67.8, 4.2, -66.2, 6.6, -61.4, 7.2, -55, 7, -50.2, 4.5, -50.6, 4.1, -54.6, 4, -59.4, 3, -62.8, 1.4, -64.8]
      : [-7, -50, -7.3, -55, -6.6, -61.4, -4.2, -66.2, 0, -67.8, 4.2, -66.2, 6.6, -61.4, 7.3, -55, 7, -50, 3, -48.8, 0, -49.4, -3, -48.8, -7, -50];
    const cara = frente ? mancha(C([-4.3, -62, -4.4, -57, -3.7, -53, -1.5, -50, 0, -49.5, 1.5, -50, 3.7, -53, 4.4, -57, 4.3, -62, 0, -66, -4.3, -62]), PAPEL)
      + pincel(C([-4.3, -57, -3.7, -53, -1.5, -50, 0, -49.5, 1.5, -50, 3.7, -53, 4.3, -57]), 0.45)
      + [[-3.9, -57.9, -2.3, -56.9, -0.9, -57.5, 0.95], [0.9, -57.5, 2.3, -56.9, 3.9, -57.9, 0.95], [-3.9, -59.7, -2.6, -60.3, -1, -59.7, 0.55], [1, -59.7, 2.6, -60.3, 3.9, -59.7, 0.55], [0.4, -58, 0.7, -55.6, -0.4, -54.8, 0.3]].map(n => pincel(C(n.slice(0, 6)), n[6])).join('')
      + mancha(C([-1.6, -52.7, -0.5, -53.4, 0, -53.1, 0.5, -53.4, 1.6, -52.7, 0, -51.6, -1.6, -52.7]), ROJO) : '';
    return { piernas: piernas + zapatos, cuerpo: brazos + torso + cara + mancha(C(melena), TINTA) + pincel(C([-5.4, -60, -3.6, -64, -0.6, -66]), 0.45, '#8b8794') };
  }

  function vestido(talla, d, color, cara, id) {
    const m = M.medidasDe(talla), cur = M.curvaCostado(m, d);
    const e = 1 / (m.busto / 88); // el figurín es siempre el mismo
    const X = y => cur.x(y) * KX * e;
    const frente = cara === 'frente';
    const yA = -m.lateral;
    // En el frente, el costado izquierdo del cuerpo se ve a la derecha.
    const largoDe = s => {
      const izq = frente ? s > 0 : s < 0;
      if (d.ruedo === 'diagonal') return d.largo + (izq ? 1 : -1) * d.desnivel / 2;
      if (d.ruedo === 'picos') return d.largo + d.desnivel / 2;
      return d.largo - 0.8;
    };
    const centro = d.largo - (d.ruedo === 'picos' ? d.desnivel / 2 : 0);
    const lado = s => { const o = [], fin = largoDe(s); for (let i = 0; i <= 40; i++) { const y = yA + (fin - yA) * i / 40; o.push({ x: s * X(y), y }); } return o; };
    const der = lado(1), izq = lado(-1);
    const S = { x: 7.4, y: frente ? -28 : yA - 1.6 };
    const ax = X(yA);
    let esc, cy;
    if (frente && d.escote === 'volcado') { cy = S.y + d.profEscote * 1.05; esc = `C${f(-S.x * 0.72)} ${f(cy + 1)} ${f(S.x * 0.72)} ${f(cy + 1)} ${S.x} ${f(S.y)}`; }
    else if (frente && d.escote === 'v') { cy = S.y + d.profEscote; esc = `Q${f(-S.x * 0.45)} ${f(cy - d.profEscote * 0.35)} 0 ${f(cy)}Q${f(S.x * 0.45)} ${f(cy - d.profEscote * 0.35)} ${S.x} ${f(S.y)}`; }
    else if (frente && d.escote === 'recto') { cy = S.y + Math.min(4, d.profEscote * 0.25); esc = `Q${f(-S.x * 0.6)} ${f(cy)} 0 ${f(cy)}Q${f(S.x * 0.6)} ${f(cy)} ${S.x} ${f(S.y)}`; }
    else if (frente) { cy = S.y + d.profEscote; esc = `C${f(-S.x)} ${f(cy + 0.5)} ${f(-S.x * 0.6)} ${f(cy)} 0 ${f(cy)}C${f(S.x * 0.6)} ${f(cy)} ${S.x} ${f(cy + 0.5)} ${S.x} ${f(S.y)}`; }
    else if (d.espalda === 'recta') { cy = S.y + 0.8; esc = `Q0 ${f(cy + 0.6)} ${S.x} ${f(S.y)}`; }
    else { cy = S.y + d.profEspalda; esc = `C${f(-S.x * 0.95)} ${f(cy)} ${f(-S.x * 0.5)} ${f(cy)} 0 ${f(cy)}C${f(S.x * 0.5)} ${f(cy)} ${f(S.x * 0.95)} ${f(cy)} ${S.x} ${f(S.y)}`; }
    const sisa = s => frente ? `C${f(s * 8.2)} ${f(S.y + 5.5)} ${f(s * 12)} ${f(yA + 0.2)} ${f(s * ax)} ${f(yA)}` : `Q${f(s * 11)} ${f(yA - 0.2)} ${f(s * ax)} ${f(yA)}`;
    const pD = der[40], pI = izq[40];
    const ruedo = `Q${f(pD.x * 0.45)} ${f(centro + (d.ruedo === 'diagonal' ? (pD.y - centro) * 0.45 : 0.6))} 0 ${f(centro)}Q${f(pI.x * 0.45)} ${f(centro + (d.ruedo === 'diagonal' ? (pI.y - centro) * 0.45 : 0.6))} ${f(pI.x)} ${f(pI.y)}`;
    const cuerpo = `M${-S.x} ${f(S.y)}${esc}${sisa(1)}L${der.slice(1).map(p => f(p.x) + ' ' + f(p.y)).join('L')}${ruedo}L${izq.slice(0, 40).reverse().map(p => f(p.x) + ' ' + f(p.y)).join('L')}`
      + (frente ? `C${f(-12)} ${f(yA + 0.2)} ${f(-8.2)} ${f(S.y + 5.5)} ${-S.x} ${f(S.y)}Z` : `Q-11 ${f(yA - 0.2)} ${-S.x} ${f(S.y)}Z`);

    // La pose: torso fino, cadera quebrada hacia la pierna de apoyo y hombros al revés.
    const sg = frente ? 1 : -1;
    const pose = p => {
      const c = Math.exp(-(((p.y - 18) / 24) ** 2)), t = 1 / (1 + Math.exp((p.y + 14) / 6));
      const k = Math.max(0, p.y < yA ? (p.y + 42) / (yA + 42) : (8 - p.y) / (8 - yA)); // sube la axila y alarga el talle
      const fino = 1 - (0.18 + 0.11 * Math.exp(-(((p.y + 2) / 8) ** 2))) / (1 + Math.exp((p.y - 8) / 4)) / (1 + Math.exp(-(p.y + 46)));
      if (p.y < -49.5) return { x: p.x * 0.88, y: -49.5 + (p.y + 49.5) * 0.88 }; // cabeza chica, como en los figurines
      return { x: p.x * fino - 2.4 * c * sg, y: p.y - 8.5 * k * k * (3 - 2 * k) + p.x * sg * (0.09 * c - 0.05 * t) };
    };
    const linea = s => muestra(s, pose), F = figurin(frente, pose);
    let tiras = '';
    const cruz = !frente && d.breteles === 'cruzados';
    for (const s of [-1, 1]) {
      const t = ruta(linea(`M${s * S.x} ${f(S.y + 0.3)}Q${f(cruz ? 0 : s * 7.9)} ${f((S.y - 42.8) / 2)} ${f((cruz ? -s : s) * 8.6)} -42.8`));
      tiras += `<path d="${t}" fill="none" stroke="${TINTA}" stroke-width="1.15"/><path d="${t}" fill="none" stroke="${color}" stroke-width=".6"/>`;
    }
    // Ruedo con las ondas que hace la falda al bies.
    const recto = muestra(`M${f(pD.x)} ${f(pD.y)}${ruedo}`, p => p), onda = Math.min(1.5, 0.35 + d.vuelo * 0.1);
    const bajo = recto.map((p, i) => ({ x: p.x, y: p.y + onda * Math.sin(i / (recto.length - 1) * 6 * Math.PI) }));
    const en = (u, y) => ({ x: u * X(y), y }), alRuedo = u => bajo[Math.round((1 - u) / 2 * (bajo.length - 1))];
    const contorno = linea(cuerpo.replace(ruedo, ruta(bajo).replace('M', 'L')));
    const h = d.largo;
    // Pliegue de la falda: nace en u0 a la altura y0 y cae hasta el ruedo en u1; `hasta` lo corta antes.
    const caida = (u0, y0, u1, w, col, hasta = 1, fase = 0) => {
      const a = en(u0, y0), b = alRuedo(u1), p = [];
      for (let i = 0; i <= 24; i++) { const t = i / 24 * hasta; p.push(pose({ x: a.x + (b.x - a.x) * t + 1.1 * Math.sin(t * Math.PI) * (u1 - u0 > 0 ? -1 : 1), y: a.y + (b.y - a.y) * t })); }
      return pincel(p, col === TINTA ? w : w * Math.min(1, h * hasta / 70), col, fase);
    };
    const medio = mezcla(color, '#0a0612', 0.3), tenue = mezcla(color, '#ffffff', 0.42), brillo = mezcla(color, '#ffffff', 0.86);
    const tira = (n, w, col, fase) => pincel(curva(n).map(p => pose({ x: p.x * sg, y: p.y })), w, col, fase);
    const satin = caida(0.75 * sg, 20, 0.86 * sg, 6, medio) + caida(-0.1 * sg, 26, -0.17 * sg, 3.6, medio, 1, 1) + caida(-0.8 * sg, 34, -0.8 * sg, 2.6, medio, 1, 2) + caida(0.35 * sg, h * 0.5, 0.5 * sg, 3, medio)
      + tira([9.6, -14, 7.4, -6, 8.4, 4, 13, 16], 3.4, medio) + tira([-9, -3, -3, 1, 4, 8, 9, 18], 1.8, medio, 1)
      + caida(-0.5 * sg, 12, -0.5 * sg, 4.2, tenue, 0.97) + caida(0.22 * sg, 22, 0.2 * sg, 3.6, tenue, 0.95, 1) + tira([-8.6, -15, -6.6, -8, -6.2, 0, -8.6, 10], 3, tenue)
      + caida(-0.56 * sg, 16, -0.52 * sg, 1.9, brillo, 0.72) + caida(0.24 * sg, 34, 0.2 * sg, 1.4, brillo, 0.8, 1) + tira([-8, -13, -6.6, -7, -6.6, -2], 1.3, brillo) + tira([3, 6, 6.4, 13, 7.4, 24], 1.5, brillo);
    const tintas = caida(-0.12 * sg, 30, -0.17 * sg, 0.7, TINTA) + caida(0.6 * sg, 24, 0.5 * sg, 0.6, TINTA, 1, 2) + caida(-0.86 * sg, h * 0.55, -0.83 * sg, 0.5, TINTA)
      + tira([-10, 1, -5, 2.4, -1, 6], 0.5) + tira([10, -1, 6, 1, 3, 4.4], 0.45) + tira([-12, 11, -7, 12, -3, 15.6], 0.4);
    let pliegues = '';
    if (frente && d.escote === 'volcado') for (let i = 0; i < 4; i++) {
      const q = cy + 1.6 + i * (2 + d.profEscote * 0.2), sx = S.x + 0.5 + i * 0.9, sy = S.y + 1 + i * 2.2;
      const c = (dy, k) => linea(`M${f(-sx * k)} ${f(sy + dy)}C${f(-sx * 0.55)} ${f(q + dy + 1.4)} ${f(sx * 0.7)} ${f(q + dy + 2)} ${f(sx * k)} ${f(sy + dy)}`);
      pliegues += pincel(c(0.9, 0.96), 1.7, medio, i) + pincel(c(2, 0.8), 1, i % 2 ? tenue : brillo, i + 1) + pincel(c(0, 1), 0.6, TINTA, i);
    }
    let tajos = '', claros = '';
    for (const s of [-1, 1]) {
      const esIzq = frente ? s > 0 : s < 0;
      if (d.tajo === 'no' || (d.tajo === 'izquierdo' && !esIzq)) continue;
      const fin = largoDe(s), y = Math.max(8, fin - d.altoTajo), b = s * X(fin);
      const borde = linea(`M${f(s * X(y))} ${f(y)}Q${f(b - s * 3)} ${f((y + fin) / 2 + 4)} ${f(b - s * 10)} ${f(fin + 2)}`);
      claros += ruta(borde.concat({ x: b + s * 4, y: fin + 3 }, { x: s * (X(y) + 4), y }), 1);
      tajos += pincel(borde, 0.8);
    }
    // Puntilla: ondas que asoman del borde y una banda clara calada adentro.
    const lineaEscote = linea(`M${-S.x} ${f(S.y)}${esc}`), lineaRuedo = bajo.map(pose), nieve = mezcla(color, '#ffffff', 0.78);
    let ondas = '', banda = '';
    const encaje = (p, r, dy) => {
      let l = r;
      p.forEach((q, i) => {
        for (let k = 1; i && k <= 6; k++) {
          const z = { x: p[i - 1].x + (q.x - p[i - 1].x) * k / 6, y: p[i - 1].y + (q.y - p[i - 1].y) * k / 6 };
          l += M.dist(p[i - 1], q) / 6;
          if (l >= r * 1.8) { l = 0; ondas += `<circle cx="${f(z.x)}" cy="${f(z.y + dy * 0.15)}" r="${r}" fill="${nieve}" stroke="${TINTA}" stroke-width=".32"/>`; }
        }
      });
      const t = k => ruta(p.map(q => ({ x: q.x, y: q.y - dy * k })));
      banda += `<path d="${t(0.5)}" fill="none" stroke="${nieve}" stroke-width="${f(Math.abs(dy))}"/><path d="${t(0.5)}" fill="none" stroke="${medio}" stroke-width="${f(r * 0.7)}" stroke-dasharray=".01 ${f(r * 1.5)}" stroke-linecap="round"/><path d="${t(1)}" fill="none" stroke="${TINTA}" stroke-width=".28"/>`;
    };
    if ((d.puntilla === 'escote' || d.puntilla === 'ambos') && !(frente && d.escote === 'volcado')) encaje(lineaEscote, 0.8, -1.7);
    if (d.puntilla === 'ruedo' || d.puntilla === 'ambos') encaje(lineaRuedo, 1.35, 3.4);
    const centroCos = (frente ? d.costuraDel && d.escote !== 'volcado' : d.costuraEsp) ? pincel(linea(`M0 ${f(cy)}Q0 ${f(cy + 1)} 0 ${f(cy + 2)}${lado(1).filter(p => p.y > cy + 2 && p.y < centro).map(p => `L0 ${f(p.y)}`).join('')}L0 ${f(centro)}`), 0.4) : '';
    const costado = s => pincel(linea(`M${s * S.x} ${f(S.y)}${sisa(s)}` + (s > 0 ? der : izq).slice(1).map(p => `L${f(p.x)} ${f(p.y)}`).join('')), s * sg > 0 ? 1.05 : 0.8, TINTA, s);
    return `<svg viewBox="-31 -70 62 204" role="img" aria-label="Vestido visto de ${frente ? 'frente' : 'espalda'}">
<defs>
<filter id="${id}a" filterUnits="userSpaceOnUse" x="-31" y="-32" width="62" height="166"><feTurbulence type="fractalNoise" baseFrequency=".07 .03" numOctaves="3" seed="${frente ? 4 : 9}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -1.05"/><feComposite in="SourceGraphic" operator="in"/></filter>
<clipPath id="${id}k"><path d="${ruta(contorno, 1)}"/></clipPath><clipPath id="${id}s"><path d="${claros || 'M0 0'}"/></clipPath>
</defs>
<rect x="-31" y="-70" width="62" height="204" rx="2" fill="${PAPEL}"/>${F.piernas}${F.cuerpo}${ondas}${tiras}
<path d="${ruta(contorno, 1)}" fill="${color}"/><g clip-path="url(#${id}k)"><rect x="-31" y="-32" width="62" height="166" fill="${medio}" opacity=".6" filter="url(#${id}a)"/>${satin}${tintas}${pliegues}${centroCos}${banda}${pincel(lineaRuedo, 1.7, TINTA, 2)}
${claros ? `<g clip-path="url(#${id}s)"><rect x="-31" y="-32" width="62" height="166" fill="${mezcla(color, '#0a0612', 0.5)}"/>${F.piernas}</g>${tajos}` : ''}</g>
${costado(-1)}${costado(1)}${pincel(lineaEscote, 0.8)}</svg>`;
  }

  function moldes(T, nidos, verHojas) {
    let x = 0, out = '', y0 = 0, y1 = 0;
    const cajas = T.piezas.map((p, i) => M.caja([].concat(p.corte, ...nidos.map(n => n.piezas[i].corte))));
    cajas.forEach(c => { y0 = Math.min(y0, c.y0); y1 = Math.max(y1, c.y1); });
    T.piezas.forEach((p, i) => {
      const c = cajas[i], cx = p.modo === 'entera' ? 0 : p.medio.X(8) / 2;
      let g = '';
      if (verHojas) M.hojas(p.corte, nidos.map(n => n.piezas[i].corte)).lista.forEach(h => {
        g += `<rect class="hoja" x="${f(h.x)}" y="${f(h.y)}" width="${M.HOJA.w}" height="${M.HOJA.h}"/><text class="cod" x="${f(h.x + 0.8)}" y="${f(h.y + 2.6)}">${h.cod}</text>`;
      });
      g += nidos.map(n => `<path class="nido" d="${ruta(n.piezas[i].corte, 1)}"/>`).join('');
      g += `<path class="corte${verHojas ? ' calado' : ''}" d="${ruta(p.corte, 1)}"/><path class="costura" d="${ruta(p.costura, 1)}"/>`;
      g += p.doble.map(q => `<path class="costura" d="${ruta(q)}"/>`).join('') + p.pinzas.map(q => `<path class="fino" d="${ruta(q)}"/>`).join('');
      p.marcas.forEach(k => {
        if (k.linea) g += `<path class="piquete" d="${ruta(k.linea)}"/><text class="nota" text-anchor="${k.s > 0 ? 'end' : 'start'}" x="${f(k.p.x - k.s * 1.1)}" y="${f(k.p.y + 0.6)}">${k.n}</text>`;
        else g += `<circle class="punto" cx="${f(k.punto.x)}" cy="${f(k.punto.y + 0.6)}" r=".5"/>`;
      });
      const [a, b] = p.hilo;
      g += `<path class="hilo" d="${ruta(p.hilo)}M${f(a.x + 2)} ${f(a.y - 0.5)}L${f(a.x)} ${f(a.y)}L${f(a.x + 0.5)} ${f(a.y - 2)}M${f(b.x - 2)} ${f(b.y + 0.5)}L${f(b.x)} ${f(b.y)}L${f(b.x - 0.5)} ${f(b.y + 2)}"/>`;
      g += `<text class="nota" transform="translate(${f((a.x + b.x) / 2 + 1.4)} ${f((a.y + b.y) / 2 + 1.4)}) rotate(-45)" text-anchor="middle">hilo</text>`;
      g += `<text class="nombre" text-anchor="middle" x="${f(cx)}" y="7.5">${p.nombre}</text>`;
      if (p.modo === 'medio') g += `<text class="nota" transform="translate(1.9 ${f((p.centro[0].y + p.centro[1].y) / 2 + 22)}) rotate(-90)">centro, calcar en espejo</text>`;
      out += `<g transform="translate(${f(x - c.x0)} 0)">${g}</g>`;
      x += c.w + (verHojas ? 14 : 6);
    });
    const pad = verHojas ? 14 : 2;
    return `<svg viewBox="${-pad} ${f(y0 - pad)} ${f(x + 2 * pad - (verHojas ? 14 : 6))} ${f(y1 - y0 + 2 * pad + (verHojas ? 12 : 0))}" role="img" aria-label="Moldes del vestido">${out}</svg>`;
  }

  function tizada(z, ancho) {
    if (!z.entra) return '';
    const L = z.comprar * 100;
    return `<svg viewBox="-1 -1 ${ancho + 2} ${f(L + 2)}" role="img" aria-label="Cómo acomodar las piezas en la tela"><rect class="tela" width="${ancho}" height="${f(L)}"/>`
      + z.piezas.map(p => {
        const c = M.caja(p.pts), mx = p.pts.reduce((s, q) => s + q.x, 0) / p.pts.length, my = p.pts.reduce((s, q) => s + q.y, 0) / p.pts.length;
        return `<path class="enTela" d="${ruta(p.pts, 1)}"/><text class="nombreTela" text-anchor="middle" x="${f((mx + (c.x0 + c.x1) / 2) / 2)}" y="${f((my + (c.y0 + c.y1) / 2) / 2)}">${p.nombre}</text>`;
      }).join('') + '</svg>';
  }

  root.Dibujo = { vestido, moldes, tizada };
})(self);
