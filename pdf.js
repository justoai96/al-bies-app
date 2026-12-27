/* PDF en hojas A4 a tamaño real. Trabaja en centímetros: 1 unidad del molde = 1 cm impreso. */
(function (root) {
  'use strict';
  const M = root.Moldes || (typeof require !== 'undefined' ? require('./moldes.js') : null);
  const TRAZOS = [[0.6, 0.2], [0.15, 0.2], [0.9, 0.2, 0.15, 0.2], [0.35, 0.35], [1.2, 0.3], [0.5, 0.15, 0.15, 0.15, 0.15, 0.15], [0.08, 0.12]];
  const cm = n => n.toFixed(1).replace('.', ',');

  /* datos: {talle, talla, otros:[{talle, talla}], diseno, tela, ancho, titulo} */
  function crear(JsPDF, datos) {
    const { diseno: d, talla, talle, tela, ancho } = datos;
    const doc = new JsPDF({ unit: 'cm', format: 'a4', compress: true });
    const T = M.trazar(talla, d), R = M.resumen(talla, d), H = M.HOJA;
    const otros = (datos.otros || []).map((o, i) => ({ ...o, T: M.trazar(o.talla, d), dash: TRAZOS[i % TRAZOS.length] }));
    const piezas = T.piezas.map((p, i) => {
      const nidos = otros.map(o => ({ talle: o.talle, dash: o.dash, corte: o.T.piezas[i].corte, pinzas: o.T.piezas[i].pinzas, breteles: o.T.piezas[i].marcas.filter(k => k.punto) }));
      return { p, nidos, plan: M.hojas(p.corte, nidos.map(n => n.corte)) };
    });
    const total = piezas.reduce((s, z) => s + z.plan.lista.length, 0);

    // ----- portada -----
    let y = 2.2;
    const txt = (t, x, tam, peso) => {
      doc.setFont('helvetica', peso || 'normal'); doc.setFontSize(tam);
      const l = doc.splitTextToSize(t, 21 - x - 1.5);
      if (y + l.length * tam * 0.045 > 28.4) { doc.addPage(); y = 2; }
      doc.text(l, x, y); y += l.length * tam * 0.0425 + 0.12;
    };
    doc.setTextColor(20);
    txt(datos.titulo || 'Vestido lencero al bies', 1.5, 20, 'bold');
    txt('Talle ' + talle + (otros.length ? ' (en línea cortada: ' + otros.map(o => o.talle).join(', ') + ')' : '')
      + ' · busto ' + cm(talla.busto) + ', cintura ' + cm(talla.cintura) + ', cadera ' + cm(talla.cadera) + ' cm', 1.5, 11);
    y += 0.3;
    doc.setLineWidth(0.03); doc.setDrawColor(20);
    const cy = y;
    doc.rect(1.5, cy, 10, 10);
    for (let i = 1; i < 10; i++) { doc.line(1.5 + i, cy, 1.5 + i, cy + (i === 5 ? 0.6 : 0.3)); doc.line(1.5, cy + i, 1.5 + (i === 5 ? 0.6 : 0.3), cy + i); }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Medí este cuadrado: 10 x 10 cm', 6.5, cy + 4.6, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
    doc.text(['Imprimí al 100 %, sin "ajustar a la página".', 'Si no mide 10 cm justos, no cortes:', 'corregí la escala de la impresora.'], 6.5, cy + 5.3, { align: 'center' });
    const lat = ['Prenda terminada',
      'Busto ' + cm(T.contorno.busto) + ' cm', 'Cintura ' + cm(T.contorno.cintura) + ' cm', 'Cadera ' + cm(T.contorno.cadera) + ' cm',
      'Largo desde la cintura ' + cm(d.largo) + ' cm', '',
      'Márgenes ya incluidos', 'Costados y ruedo 1,5 cm', 'Escotes y sisas 0,7 cm'];
    lat.forEach((l, i) => { doc.setFont('helvetica', i === 0 || i === 6 ? 'bold' : 'normal'); doc.setFontSize(10.5); doc.text(l, 12.3, cy + 0.5 + i * 0.62); });
    y = cy + 11.1;
    txt('Piezas para cortar', 1.5, 13, 'bold');
    piezas.forEach(z => txt('- ' + z.p.nombre + ': ' + z.p.corta + ' (' + z.plan.lista.length + ' hojas).', 1.5, 10));
    txt('- Breteles: 2 tiras al bies de 3 x ' + R.bretel + ' cm. Ajustá el largo en la prueba.', 1.5, 10);
    txt('- Vivo para escotes y sisas: tira al bies de 3 x ' + Math.ceil(R.vivo * 1.08) + ' cm.', 1.5, 10);
    if (R.puntilla) txt('- Puntilla: ' + (Math.ceil(R.puntilla * 1.06 / 10) / 10).toFixed(1).replace('.', ',') + ' m.', 1.5, 10);
    const tz = M.tizada(talla, d, ancho);
    txt('- Tela: ' + tela.nombre + ' de ' + ancho + ' cm de ancho, ' + (tz.entra ? tz.comprar.toFixed(1).replace('.', ',') + ' m.' : 'no entra: hace falta un ancho de ' + tz.necesario + ' cm o costura al centro.'), 1.5, 10);
    y += 0.2;
    txt('Cómo armar el molde', 1.5, 13, 'bold');
    txt('Cada hoja lleva un código: la letra es la fila y el número es la columna. Recortá el borde derecho y el de abajo por la línea fina, apoyalos sobre la hoja vecina y hacé coincidir los rombos.', 1.5, 10);
    y += 0.2;
    txt('Orden de costura', 1.5, 13, 'bold');
    M.pasos(d, tela).forEach((s, i) => txt((i + 1) + '. ' + s, 1.5, 10));

    // ----- moldes -----
    let n = 0;
    for (const { p, nidos, plan } of piezas) {
      for (const h of plan.lista) {
        n++;
        doc.addPage();
        const ox = H.borde - h.x, oy = H.borde - h.y;
        const linea = (pts, cerrar) => {
          const c = M.caja(pts);
          if (c.x1 < h.x - 1 || c.x0 > h.x + H.w + 1 || c.y1 < h.y - 1 || c.y0 > h.y + H.h + 1) return;
          const l = pts.slice(1).map((q, i) => [q.x - pts[i].x, q.y - pts[i].y]);
          doc.lines(l, pts[0].x + ox, pts[0].y + oy, [1, 1], 'S', !!cerrar);
        };
        const T0 = (t, x, yy, tam, op) => { doc.setFontSize(tam); doc.text(t, x + ox, yy + oy, op); };
        doc.saveGraphicsState();
        doc.rect(H.borde, H.borde, H.w, H.h, null); doc.clip(); doc.discardPath();
        doc.setDrawColor(20); doc.setTextColor(20);
        for (const k of nidos) {
          doc.setLineWidth(0.03); doc.setLineDashPattern(k.dash, 0); linea(k.corte, true);
          k.pinzas.forEach(q => linea(q));
          k.breteles.forEach(q => doc.circle(q.punto.x + ox, q.punto.y + 0.5 + oy, 0.12, 'S'));
          const b = k.corte.reduce((a, q) => (q.x + q.y > a.x + a.y ? q : a));
          doc.setLineDashPattern([], 0); T0('T' + k.talle, b.x - 1.6, b.y - 0.35, 8);
        }
        doc.setLineDashPattern([], 0); doc.setLineWidth(0.06); linea(p.corte, true);
        doc.setLineWidth(0.025); doc.setLineDashPattern([0.3, 0.2], 0); linea(p.costura, true);
        p.doble.forEach(q => linea(q));
        doc.setLineDashPattern([], 0);
        p.pinzas.forEach(q => linea(q));
        doc.setLineWidth(0.05);
        p.marcas.forEach(k => {
          if (k.linea) {
            linea(k.linea);
            T0(k.n === 'tajo' ? (d.tajo === 'izquierdo' ? 'tajo (solo costado izquierdo)' : 'tajo') : k.n, k.p.x - k.s * 0.7, k.p.y + 0.12, 8, { align: k.s > 0 ? 'right' : 'left' });
          } else {
            doc.circle(k.punto.x + ox, k.punto.y + 0.5 + oy, 0.12, 'S');
            T0('bretel', k.punto.x, k.punto.y + 1.1, 8, { align: 'center' });
          }
        });
        // hilo de la tela, con flechas
        linea(p.hilo);
        const [a, b] = p.hilo;
        linea([{ x: a.x + 0.9, y: a.y - 0.25 }, a, { x: a.x + 0.25, y: a.y - 0.9 }]);
        linea([{ x: b.x - 0.9, y: b.y + 0.25 }, b, { x: b.x - 0.25, y: b.y + 0.9 }]);
        T0('hilo de la tela (45°)', (a.x + b.x) / 2 + 0.5, (a.y + b.y) / 2 + 0.5, 9, { angle: 45 });
        const X = p.modo === 'entera' ? 0 : p.medio.X(8) / 2;
        doc.setFont('helvetica', 'bold'); T0(p.nombre + ' · talle ' + talle, X, 6, 15, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        T0(doc.splitTextToSize(p.corta, 14), X, 7, 9.5, { align: 'center' });
        if (p.modo !== 'entera') {
          const c = (p.centro[0].y + p.centro[1].y) / 2;
          T0(p.modo === 'medio' ? 'centro: calcar en espejo' : 'costura del centro', 0.5, c + 8, 9, { angle: 90 });
        }
        doc.restoreGraphicsState();

        // marco, rombos de encastre y código
        doc.setDrawColor(120); doc.setLineWidth(0.015); doc.setLineDashPattern([], 0);
        doc.rect(H.borde, H.borde, H.w, H.h, 'S');
        const rombo = (x, yy) => doc.lines([[0.3, 0.3], [-0.3, 0.3], [-0.3, -0.3]], x, yy - 0.3, [1, 1], 'S', true);
        const mx = H.borde + H.w / 2, my = H.borde + H.h / 2;
        rombo(H.borde, my); rombo(H.borde + H.w, my); rombo(mx, H.borde); rombo(mx, H.borde + H.h);
        doc.setTextColor(120); doc.setFont('helvetica', 'bold'); doc.setFontSize(22);
        doc.text(h.cod, H.borde + 0.4, H.borde + 1.1);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
        doc.text(p.nombre + ' · talle ' + talle + ' · hoja ' + n + ' de ' + total, H.borde + 0.4, H.borde + 1.6);
      }
    }
    return { doc, total: total, paginas: doc.getNumberOfPages() };
  }

  const api = { crear };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MoldesPDF = api;
})(typeof self !== 'undefined' ? self : globalThis);
