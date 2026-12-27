/* Dibujos en SVG: el vestido puesto en el maniquí, los moldes y la tizada. */
(function (root) {
  'use strict';
  const M = root.Moldes;
  const f = n => (Math.round(n * 100) / 100).toString();
  const ruta = (pts, cierra) => 'M' + pts.map(p => f(p.x) + ' ' + f(p.y)).join('L') + (cierra ? 'Z' : '');
  const KX = 0.76;

  function mezcla(hex, con, t) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(con.slice(1), 16);
    const c = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return '#' + [16, 8, 0].map(s => c(s).toString(16).padStart(2, '0')).join('');
  }

  function vestido(talla, d, color, cara, id) {
    const m = M.medidasDe(talla), cur = M.curvaCostado(m, d);
    const e = 1 / (m.busto / 88); // el maniquí es siempre el mismo
    const X = y => cur.x(y) * KX * e;
    const frente = cara === 'frente';
    const yA = -m.lateral, claro = mezcla(color, '#ffffff', 0.55), osc = mezcla(color, '#0a0612', 0.45), masOsc = mezcla(color, '#0a0612', 0.68);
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

    const hombro = -42.5;
    let tiras = '';
    const cruz = !frente && d.breteles === 'cruzados';
    for (const s of [-1, 1]) {
      const hx = 8.6;
      tiras += `<path d="M${s * S.x} ${f(S.y + 0.3)}Q${f(cruz ? 0 : s * 7.9)} ${f((S.y + hombro) / 2)} ${f((cruz ? -s : s) * hx)} ${hombro}" fill="none" stroke="${osc}" stroke-width=".95"/>`
        + `<path d="M${s * S.x} ${f(S.y + 0.3)}Q${f(cruz ? 0 : s * 7.9)} ${f((S.y + hombro) / 2)} ${f((cruz ? -s : s) * hx)} ${hombro}" fill="none" stroke="${color}" stroke-width=".6"/>`;
    }
    let pliegues = '';
    if (frente && d.escote === 'volcado') {
      const k = d.profEscote;
      for (let i = 1; i <= 4; i++) {
        const q = cy + 1 + i * (1.6 + k * 0.17), sx = S.x + i * 1.05, sy = S.y + i * 2.1;
        pliegues += `<path d="M${f(-sx)} ${f(sy)}C${f(-sx * 0.6)} ${f(q + 1)} ${f(sx * 0.6)} ${f(q + 1)} ${f(sx)} ${f(sy)}" fill="none" stroke="${masOsc}" stroke-width="1.1" opacity="${0.62 - i * 0.1}" filter="url(#${id}b)"/>`
          + `<path d="M${f(-sx * 0.9)} ${f(sy + 0.6)}C${f(-sx * 0.55)} ${f(q + 2.5)} ${f(sx * 0.55)} ${f(q + 2.5)} ${f(sx * 0.9)} ${f(sy + 0.6)}" fill="none" stroke="${claro}" stroke-width="1" opacity="${0.75 - i * 0.1}" filter="url(#${id}b)"/>`;
      }
    }
    // Brillos en diagonal: así se quiebra el satén cortado al bies.
    const h = d.largo;
    const luz = [[-13, 8, -4, 24, -9, h * 0.75], [6, -6, 11, 14, 9, h * 0.92], [-2, 22, 3, h * 0.5, -1, h * 0.98], [-14, 30, -11, h * 0.6, -15, h]]
      .map(([a, b, c, q, g, z], i) => `<path d="M${a} ${f(b)}Q${c} ${f(q)} ${g} ${f(z)}" fill="none" stroke="${i % 3 ? claro : '#fff'}" stroke-width="${[2.6, 3, 2, 1.8][i]}" opacity=".5" filter="url(#${id}c)" stroke-linecap="round"/>`).join('')
      + [[-8, 2, -1, 16, -4, h * 0.85], [12, 4, 15, 26, 14, h * 0.95], [3, 14, 6, 40, 4, h]]
        .map(([a, b, c, q, g, z]) => `<path d="M${a} ${f(b)}Q${c} ${f(q)} ${g} ${f(z)}" fill="none" stroke="${masOsc}" stroke-width="2.4" opacity=".4" filter="url(#${id}c)" stroke-linecap="round"/>`).join('');
    let tajos = '';
    for (const s of [-1, 1]) {
      const esIzq = frente ? s > 0 : s < 0;
      if (d.tajo === 'no' || (d.tajo === 'izquierdo' && !esIzq)) continue;
      const fin = largoDe(s), y = Math.max(8, fin - d.altoTajo), b = s * X(fin);
      tajos += `<path d="M${f(s * X(y))} ${f(y)}Q${f(b - s * 3)} ${f((y + fin) / 2 + 6)} ${f(b - s * 7.5)} ${f(fin + 1.5)}L${f(b + s * 2)} ${f(fin + 2)}L${f(s * (X(y) + 1.5))} ${f(y)}Z" fill="var(--maniqui)"/><path d="M${f(s * X(y))} ${f(y)}Q${f(b - s * 3)} ${f((y + fin) / 2 + 6)} ${f(b - s * 7.5)} ${f(fin)}" fill="none" stroke="${masOsc}" stroke-width=".5"/>`;
    }
    const enc = `stroke="${mezcla(color, '#ffffff', 0.35)}" fill="none" stroke-linecap="round"`;
    let puntilla = '';
    if ((d.puntilla === 'escote' || d.puntilla === 'ambos') && !(frente && d.escote === 'volcado')) {
      puntilla += `<path d="M${-S.x} ${f(S.y)}${esc}" ${enc} stroke-width="2.6" stroke-dasharray=".1 1.5" opacity=".95"/><path d="M${-S.x} ${f(S.y)}${esc}" ${enc} stroke-width=".5"/>`;
    }
    if (d.puntilla === 'ruedo' || d.puntilla === 'ambos') {
      puntilla += `<path d="M${f(pD.x)} ${f(pD.y)}${ruedo}" ${enc} stroke-width="4.5" stroke-dasharray=".1 2.4" opacity=".95"/><path d="M${f(pD.x)} ${f(pD.y - 2.4)}${ruedo.replace(/Q([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)/g, (_, a, b, c, q) => `Q${a} ${f(+b - 2.4)} ${c} ${f(+q - 2.4)}`)}" ${enc} stroke-width=".4"/>`;
    }
    const cc = cara === 'frente' ? '' : `<path d="M0 ${f(cy)}L0 ${f(centro)}" stroke="${osc}" stroke-width=".3" opacity="${d.costuraEsp ? 0.9 : 0}"/>`;
    const cd = frente && d.costuraDel && d.escote !== 'volcado' ? `<path d="M0 ${f(cy)}L0 ${f(centro)}" stroke="${osc}" stroke-width=".3"/>` : '';
    return `<svg viewBox="-31 -61 62 181" role="img" aria-label="Vestido visto de ${frente ? 'frente' : 'espalda'}">
<defs>
<linearGradient id="${id}g" x1="0" x2="1" y1="0" y2=".12"><stop offset="0" stop-color="${osc}"/><stop offset=".16" stop-color="${color}"/><stop offset=".33" stop-color="${claro}"/><stop offset=".46" stop-color="${color}"/><stop offset=".62" stop-color="${mezcla(color, '#0a0612', 0.18)}"/><stop offset=".78" stop-color="${mezcla(color, '#ffffff', 0.3)}"/><stop offset="1" stop-color="${osc}"/></linearGradient>
<filter id="${id}b" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation=".45"/></filter>
<filter id="${id}c" x="-150%" y="-20%" width="400%" height="140%"><feGaussianBlur stdDeviation="1.5"/></filter>
<clipPath id="${id}k"><path d="${cuerpo}"/></clipPath>
</defs>
<path d="M-3 20L-3 114L3 114L3 20Z" fill="var(--pie)"/><ellipse cx="0" cy="115" rx="15" ry="2.6" fill="var(--pie)"/>
<path d="M-4.6 -56C-4.6 -48 -5 -45 -8 -43.5C-12 -41.8 -16.5 -41 -17.6 -38.5C-18.4 -34 -15.6 -28 -16.6 -20C-17 -12 -12.6 -6 -12.6 0C-12.8 8 -18.4 14 -18.2 23C-18 29 -15 33 -12 34L12 34C15 33 18 29 18.2 23C18.4 14 12.8 8 12.6 0C12.6 -6 17 -12 16.6 -20C15.6 -28 18.4 -34 17.6 -38.5C16.5 -41 12 -41.8 8 -43.5C5 -45 4.6 -48 4.6 -56Z" fill="var(--maniqui)"/>
<ellipse cx="0" cy="-56" rx="4.6" ry="1.5" fill="var(--pie)"/>
${tiras}<path d="${cuerpo}" fill="url(#${id}g)"/><g clip-path="url(#${id}k)">${luz}${pliegues}${tajos}${cc}${cd}</g>${puntilla}
<path d="${cuerpo}" fill="none" stroke="${masOsc}" stroke-width=".28"/></svg>`;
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
