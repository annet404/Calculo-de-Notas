/* ═══════════════════════════════════════════════
   events.js
   Registro de todos los event listeners
═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Botones principales ──────────────────────
  document.getElementById('btn-add').onclick     = openAdd;
  document.getElementById('btn-csv').onclick     = exportCSV;
  document.getElementById('btn-excel').onclick   = exportExcel;
  document.getElementById('btn-pdf').onclick     = exportPDF;

  // ── Modal alumno ─────────────────────────────
  document.getElementById('modal-close').onclick   = () => closeModal('modal-alumno');
  document.getElementById('modal-cancel').onclick  = () => closeModal('modal-alumno');
  document.getElementById('modal-save').onclick    = saveStudent;

  // Cerrar al hacer clic en el overlay
  document.getElementById('modal-alumno').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal('modal-alumno');
  });

  // ── Modal de confirmación ────────────────────
  document.getElementById('confirm-cancel').onclick = () => closeModal('modal-confirm');
  document.getElementById('confirm-ok').onclick     = () => {
    if (confirmCallback) confirmCallback();
    closeModal('modal-confirm');
  };

  document.getElementById('modal-confirm').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal('modal-confirm');
  });

  // ── Escape cierra cualquier modal abierto ────
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal('modal-alumno');
      closeModal('modal-confirm');
    }
  });

  // ── Búsqueda y filtros en tiempo real ────────
  ['search-input', 'filter-grado', 'filter-estado', 'filter-nota'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      currentPage = 1;
      render();
    });
  });

  // ── Limpiar filtros ──────────────────────────
  document.getElementById('btn-clear-filters').onclick = () => {
    document.getElementById('search-input').value  = '';
    document.getElementById('filter-grado').value  = '';
    document.getElementById('filter-estado').value = '';
    document.getElementById('filter-nota').value   = '';
    currentPage = 1;
    render();
  };

  // ── Ordenar por columna ──────────────────────
  document.querySelectorAll('th[data-col]').forEach(th => {
    th.addEventListener('click', () => {
      if (sortCol === th.dataset.col) {
        sortDir *= -1;
      } else {
        sortCol = th.dataset.col;
        sortDir = 1;
      }
      render();
    });
  });

  // ── Auto-cálculo del promedio en el form ─────
  bindPromedioCalc();

});
