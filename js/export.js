/* ═══════════════════════════════════════════════
   export.js
   Exportación de datos: CSV, Excel (xlsx) y PDF
   Exporta solo los registros del filtro activo
═══════════════════════════════════════════════ */

// ── Datos a exportar (respeta filtros activos) ─
function getExportData() {
  return getSorted(getFiltered()).map(s => ({
    'CI':            s.ci,
    'Nombre':        s.nombre,
    'Apellido':      s.apellido,
    'Grado':         s.grado,
    'Materia':       s.materia,
    'Parcial 1':     s.parcial1,
    'Parcial 2':     s.parcial2,
    'Examen':        s.examen,
    'Promedio':      s.promedio,
    'Letra':         letraGrade(s.promedio),
    'Estado':        s.activo ? 'Activo' : 'Inactivo',
    'Observaciones': s.obs || ''
  }));
}

// ── Helper: descargar Blob ─────────────────────
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ════════════════════════════════════════════════
// CSV
// ════════════════════════════════════════════════
function exportCSV() {
  const data = getExportData();
  if (!data.length) { toast('No hay datos para exportar', 'error'); return; }

  const headers = Object.keys(data[0]);
  const rows    = data.map(r =>
    headers.map(h => `"${String(r[h]).replace(/"/g, '""')}"`).join(',')
  );

  const csv  = [headers.join(','), ...rows].join('\n');
  const bom  = '\uFEFF';                          // BOM para Excel en Windows
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8' });

  downloadBlob(blob, 'calificaciones.csv');
  toast('CSV exportado exitosamente', 'success');
}

// ════════════════════════════════════════════════
// EXCEL (.xlsx)
// ════════════════════════════════════════════════
function exportExcel() {
  const data = getExportData();
  if (!data.length) { toast('No hay datos para exportar', 'error'); return; }

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Calificaciones');

  // Ancho de columnas automático
  const cols = Object.keys(data[0]).map(k => ({
    wch: Math.max(k.length, ...data.map(r => String(r[k]).length)) + 2
  }));
  ws['!cols'] = cols;

  XLSX.writeFile(wb, 'calificaciones.xlsx');
  toast('Excel exportado exitosamente', 'success');
}

// ════════════════════════════════════════════════
// PDF (jsPDF — orientación horizontal)
// ════════════════════════════════════════════════
function exportPDF() {
  const data = getExportData();
  if (!data.length) { toast('No hay datos para exportar', 'error'); return; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pw  = doc.internal.pageSize.getWidth();

  // ── Encabezado ──────────────────────────────
  doc.setFillColor(13, 17, 23);
  doc.rect(0, 0, pw, 20, 'F');

  doc.setTextColor(88, 166, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('REPORTE DE CALIFICACIONES — NotasPro', pw / 2, 13, { align: 'center' });

  doc.setTextColor(139, 148, 158);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generado: ${new Date().toLocaleString('es-PY')}  |  Total: ${data.length} registros`,
    pw / 2, 18, { align: 'center' }
  );

  // ── Definición de columnas ──────────────────
  const cols    = ['CI','Nombre','Apellido','Grado','Materia','P1','P2','Exam','Prom','Letra','Estado'];
  const colKeys = ['CI','Nombre','Apellido','Grado','Materia','Parcial 1','Parcial 2','Examen','Promedio','Letra','Estado'];
  const colW    = [20, 26, 26, 30, 32, 10, 10, 10, 14, 12, 16];
  const totalW  = colW.reduce((a, b) => a + b, 0);
  const xOff    = (pw - totalW) / 2;

  // ── Encabezados de tabla ────────────────────
  let y = 28;
  doc.setFillColor(28, 36, 51);
  doc.rect(xOff, y, totalW, 6, 'F');
  doc.setTextColor(139, 148, 158);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');

  let cx = xOff;
  cols.forEach((h, i) => {
    doc.text(h, cx + 1, y + 4);
    cx += colW[i];
  });
  y += 7;

  // ── Filas ───────────────────────────────────
  const colorLetra = {
    A: [63, 185, 80],
    B: [88, 166, 255],
    C: [227, 179, 65],
    D: [240, 136, 62],
    F: [248, 81, 73]
  };

  data.forEach((row, ri) => {
    if (y > 185) { doc.addPage(); y = 15; }

    // Fila alternada
    if (ri % 2 === 0) {
      doc.setFillColor(22, 27, 34);
      doc.rect(xOff, y, totalW, 5.5, 'F');
    }

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');

    let cx2 = xOff;
    colKeys.forEach((key, i) => {
      const cell = String(row[key]).substring(0, 18);

      if (key === 'Letra') {
        const rgb = colorLetra[row[key]] || [139, 148, 158];
        doc.setTextColor(...rgb);
      } else if (key === 'Estado') {
        doc.setTextColor(...(row[key] === 'Activo' ? [63, 185, 80] : [139, 148, 158]));
      } else {
        doc.setTextColor(230, 237, 243);
      }

      doc.text(cell, cx2 + 1, y + 3.8);
      cx2 += colW[i];
    });

    y += 5.5;
  });

  // ── Número de página ────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(110, 118, 129);
    doc.text(`Página ${i} de ${totalPages}`, pw - 15, 200, { align: 'right' });
  }

  doc.save('calificaciones.pdf');
  toast('PDF exportado exitosamente', 'success');
}
