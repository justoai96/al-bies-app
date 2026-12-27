/* Dibujos en SVG: el vestido puesto en el figurín, los moldes y la tizada. */
(function (root) {
  'use strict';
  const M = root.Moldes;
  const f = n => (Math.round(n * 100) / 100).toString();
  const ruta = (pts, cierra) => 'M' + pts.map(p => f(p.x) + ' ' + f(p.y)).join('L') + (cierra ? 'Z' : '');
  const KX = 0.63;

  function mezcla(hex, con, t) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(con.slice(1), 16);
    const c = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return '#' + [16, 8, 0].map(s => c(s).toString(16).padStart(2, '0')).join('');
  }

  // Figurín de ilustración de moda: tinta suelta, acuarela, piernas larguísimas en pose de pasarela.
  const TINTA = '#1d1a22', PIEL = '#fcefe6', ROJO = '#d0182f';
  function figurin(frente, id) {
    const trazo = `fill="${PIEL}" stroke="${TINTA}" stroke-width=".42" stroke-linejoin="round"`;
    const par = d => `<path d="${d}" ${trazo}/><path d="${d}" ${trazo} transform="scale(-1 1)"/>`;
    const piernas = ['M-12.5 24C-13 40 -10 56 -8.4 72C-9.6 86 -8 104 -6.8 120L-4.8 120.5C-4.6 104 -2.6 90 -3.8 73C-2.6 60 -1.2 44 -.6 26Z',
      'M.6 26C1 44 3.4 58 4.8 72C4.4 86 8.4 102 11.6 117L13.6 116C12 101 9.8 86 9.4 71C10.4 56 13 40 12.5 24Z'];
    const brazo = 'M-12.5 -40C-17 -39 -17.6 -34 -18 -27C-18.8 -18 -20 -12 -21 -6C-23 4 -24.5 12 -24.4 18C-25.6 22 -25.8 26 -24.2 28C-23.6 26 -22.8 24 -22.4 22C-22 24 -21.2 24 -21.2 22L-22 18C-20.6 10 -19 2 -18 -6C-16 -14 -15 -22 -13.5 -28Z';
    const zapatos = 'M-7.2 118C-7.6 123 -7 127 -4.6 130.5C-2.8 130 -3.4 125 -4.4 119.5ZM-7 121L-8.6 130.5L-7.8 130.5L-6 123ZM11.4 115C12 120 13.6 124 17 126.5C18.4 125 16 120.5 13.8 114.5ZM11.8 118L11 127L11.8 127L13 121Z';
    const torso = 'M-2.6 -52C-2.6 -46 -3 -44 -6 -42.8C-9 -41.6 -13 -41 -14 -38.5C-15 -33 -12.4 -28 -13 -20C-13 -12 -8.6 -6 -8.6 0C-9 8 -15.4 15 -15 24C-14 29 -8 30 0 29C8 30 14 29 15 24C15.4 15 9 8 8.6 0C8.6 -6 13 -12 13 -20C12.4 -28 15 -33 14 -38.5C13 -41 9 -41.6 6 -42.8C3 -44 2.6 -46 2.6 -52Z';
    const cabeza = frente
      ? `<ellipse cx="0" cy="-57.5" rx="4.6" ry="7" ${trazo}/><path d="M-4.6 -53C-7.6 -59 -6 -66.5 0 -65.8C6.4 -66.4 7.4 -59 4.8 -52C4.8 -58 3.4 -62 .2 -63.4C-1.6 -60 -4.6 -59 -4.6 -53Z" fill="${TINTA}"/>`
        + `<path d="M-3.2 -57.4L-1 -57M1 -57L3.2 -57.4M.3 -56.4L-.2 -54.6" fill="none" stroke="${TINTA}" stroke-width=".4" stroke-linecap="round"/><path d="M-1.3 -52.8Q0 -53.8 1.3 -52.8Q0 -51.6 -1.3 -52.8Z" fill="${ROJO}"/>`
      : `<ellipse cx="0" cy="-57.5" rx="5" ry="7.1" fill="${TINTA}"/>`;
    return `<rect x="-31" y="-70" width="62" height="204" rx="2" fill="#fff"/><g filter="url(#${id}t)">${piernas.map(d => `<path d="${d}" ${trazo}/>`).join('')}<path d="${zapatos}" fill="${ROJO}" stroke="${TINTA}" stroke-width=".3"/>
${par(brazo)}<path d="${torso}" ${trazo}/><ellipse cx=".6" cy="-64.8" rx="3.6" ry="3" fill="${TINTA}"/>${cabeza}</g>`;
  }

  function vestido(talla, d, color, cara, id) {
    const m = M.medidasDe(talla), cur = M.curvaCostado(m, d);
    const e = 1 / (m.busto / 88); // el figurín es siempre el mismo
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
    // Blancos de la acuarela: el papel asoma donde el pincel no llegó.
    const aguada = [[-5, -4, 2.2, 9], [7, h * 0.45, 1.8, h * 0.18], [-9, h * 0.72, 2.4, h * 0.14]]
      .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${f(y)}" rx="${rx}" ry="${f(ry)}" fill="#fff" opacity=".55" filter="url(#${id}b)" transform="rotate(12 ${x} ${f(y)})"/>`).join('');
    let tajos = '';
    for (const s of [-1, 1]) {
      const esIzq = frente ? s > 0 : s < 0;
      if (d.tajo === 'no' || (d.tajo === 'izquierdo' && !esIzq)) continue;
      const fin = largoDe(s), y = Math.max(8, fin - d.altoTajo), b = s * X(fin);
      tajos += `<path d="M${f(s * X(y))} ${f(y)}Q${f(b - s * 3)} ${f((y + fin) / 2 + 6)} ${f(b - s * 7.5)} ${f(fin + 1.5)}L${f(b + s * 2)} ${f(fin + 2)}L${f(s * (X(y) + 1.5))} ${f(y)}Z" fill="${PIEL}"/><path d="M${f(s * X(y))} ${f(y)}Q${f(b - s * 3)} ${f((y + fin) / 2 + 6)} ${f(b - s * 7.5)} ${f(fin)}" fill="none" stroke="${masOsc}" stroke-width=".5"/>`;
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
    return `<svg viewBox="-31 -70 62 204" role="img" aria-label="Vestido visto de ${frente ? 'frente' : 'espalda'}">
<defs>
<linearGradient id="${id}g" x1="0" x2="1" y1="0" y2=".12"><stop offset="0" stop-color="${osc}"/><stop offset=".16" stop-color="${color}"/><stop offset=".33" stop-color="${claro}"/><stop offset=".46" stop-color="${color}"/><stop offset=".62" stop-color="${mezcla(color, '#0a0612', 0.18)}"/><stop offset=".78" stop-color="${mezcla(color, '#ffffff', 0.3)}"/><stop offset="1" stop-color="${osc}"/></linearGradient>
<filter id="${id}t" filterUnits="userSpaceOnUse" x="-31" y="-70" width="62" height="204"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.3" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="${id}b" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation=".45"/></filter>
<filter id="${id}c" x="-150%" y="-20%" width="400%" height="140%"><feGaussianBlur stdDeviation="1.5"/></filter>
<clipPath id="${id}k"><path d="${cuerpo}"/></clipPath>
</defs>
${figurin(frente, id)}
<g filter="url(#${id}t)">${tiras}<path d="${cuerpo}" fill="${color}" opacity=".3" transform="translate(-1.3 .9)"/><path d="${cuerpo}" fill="url(#${id}g)" opacity=".82"/><g clip-path="url(#${id}k)">${aguada}${luz}${pliegues}${tajos}${cc}${cd}</g>${puntilla}
<path d="${cuerpo}" fill="none" stroke="${TINTA}" stroke-width=".45" stroke-linejoin="round"/>
<path d="${cuerpo}" fill="none" stroke="${TINTA}" stroke-width=".35" stroke-dasharray="14 9 5 17" stroke-linecap="round" transform="translate(.45 .25)"/></g></svg>`;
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
