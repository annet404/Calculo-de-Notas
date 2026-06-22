/* ═══════════════════════════════════════════════
   render.js
   Pintado de tabla, estadísticas y paginación
═══════════════════════════════════════════════ */

// ── Filtros ────────────────────────────────────
function getFiltered() {
  const q      = document.getElementById('search-input').value.toLowerCase().trim();
  const grado  = document.getElementById('filter-grado').value;
  const estado = document.getElementById('filter-estado').value;
  const nota   = document.getElementById('filter-nota').value;

  return students.filter(s => {
    const fullName = (s.nombre + ' ' + s.apellido).toLowerCase();
    if (q && !fullName.includes(q) && !s.ci.includes(q) && !s.materia.toLowerCase().includes(q)) return false;
    if (grado  && s.grado !== grado)                           return false;
    if (estado === 'activo'   && !s.activo)                    return false;
    if (estado === 'inactivo' &&  s.activo)                    return false;
    if (nota   && letraGrade(s.promedio) !== nota)             return false;
    return true;
  });
}

// ── Ordenamiento ───────────────────────────────
function getSorted(data) {
  return [...data].sort((a, b) => {
    let va = a[sortCol];
    let vb = b[sortCol];

    if (sortCol === 'nombre') {
      va = a.nombre + ' ' + a.apellido;
      vb = b.nombre + ' ' + b.apellido;
    }
    if (sortCol === 'letra') {
      va = letraGrade(a.promedio);
      vb = letraGrade(b.promedio);
    }
    if (sortCol === 'estado') {
      va = a.activo ? 1 : 0;
      vb = b.activo ? 1 : 0;
    }

    if (typeof va === 'string') return va.localeCompare(vb) * sortDir;
    return (va - vb) * sortDir;
  });
}

// ── Render principal ───────────────────────────
function render() {
  const filtered   = getFiltered();
  const sorted     = getSorted(filtered);
  const total      = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * PER_PAGE;
  const page  = sorted.slice(start, start + PER_PAGE);

  renderTable(page, total, start);
  renderPagination(totalPages, total, start);
  updateStats();
  updateSortArrows();
}

// ── Tabla ──────────────────────────────────────
function renderTable(page, total, start) {
  const tbody = document.getElementById('table-body');
  const empty = document.getElementById('empty-state');

  document.getElementById('table-count').textContent =
    `${total} registro${total !== 1 ? 's' : ''}`;

  if (page.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = '';
    return;
  }

  empty.style.display = 'none';
  tbody.innerHTML = page.map(s => buildRow(s)).join('');
}

function buildRow(s) {
  const letra = letraGrade(s.promedio);

  const statusBadge = s.activo
    ? '<span class="badge badge-green">Activo</span>'
    : '<span class="badge badge-gray">Inactivo</span>';

  return `
    <tr class="${s.activo ? '' : 'inactive'}">
      <td><span class="td-ci">${s.ci}</span></td>
      <td>
        <div class="td-nombre-main">${s.nombre} ${s.apellido}</div>
        ${s.obs ? `<div class="td-nombre-sub">${s.obs}</div>` : ''}
      </td>
      <td>${s.grado}</td>
      <td>${s.materia}</td>
      <td style="color:var(--text2)">${s.parcial1}</td>
      <td style="color:var(--text2)">${s.parcial2}</td>
      <td style="color:var(--text2)">${s.examen}</td>
      <td><span class="td-promedio">${s.promedio}</span></td>
      <td><span class="grade-pill grade-${letra}">${letra}</span></td>
      <td>${statusBadge}</td>
      <td>
        <div class="actions-cell">
          <button class="btn-icon edit"   onclick="openEdit(${s.id})"       title="Editar">${iconEdit()}</button>
          <button class="btn-icon toggle" onclick="toggleStatus(${s.id})"   title="${s.activo ? 'Inactivar' : 'Activar'}">${iconToggle()}</button>
          <button class="btn-icon del"    onclick="confirmDelete(${s.id})"  title="Eliminar">${iconDelete()}</button>
        </div>
      </td>
    </tr>`;
}

// ── SVG íconos inline ──────────────────────────
function iconEdit() {
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M11 4H4a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>`;
}

function iconToggle() {
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>
    <line x1="12" y1="2" x2="12" y2="12"/>
  </svg>`;
}

function iconDelete() {
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4h6v2"/>
  </svg>`;
}

// ── Paginación ─────────────────────────────────
function renderPagination(totalPages, total, start) {
  const infoEl = document.getElementById('page-info');
  const btnsEl = document.getElementById('page-btns');

  if (total === 0) { infoEl.textContent = ''; btnsEl.innerHTML = ''; return; }

  infoEl.textContent =
    `Mostrando ${start + 1}–${Math.min(start + PER_PAGE, total)} de ${total}`;

  if (totalPages <= 1) { btnsEl.innerHTML = ''; return; }

  let html = `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goPage(${currentPage - 1})">‹</button>`;

  for (let p = 1; p <= totalPages; p++) {
    if (totalPages <= 7 || Math.abs(p - currentPage) <= 2 || p === 1 || p === totalPages) {
      html += `<button class="page-btn ${p === currentPage ? 'active' : ''}" onclick="goPage(${p})">${p}</button>`;
    } else if (Math.abs(p - currentPage) === 3) {
      html += `<span style="padding:0 4px;color:var(--text3)">…</span>`;
    }
  }

  html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goPage(${currentPage + 1})">›</button>`;
  btnsEl.innerHTML = html;
}

function goPage(p) {
  currentPage = p;
  render();
}

// ── Stats del header y cards ───────────────────
function updateStats() {
  const active = students.filter(s => s.activo);
  const proms  = active.map(s => s.promedio);
  const avg    = proms.length
    ? (proms.reduce((a, b) => a + b, 0) / proms.length).toFixed(1)
    : '—';
  const pass = active.filter(s => s.promedio >= 60).length;
  const fail = active.filter(s => s.promedio <  60).length;

  document.getElementById('s-total').textContent = students.length;
  document.getElementById('s-avg').textContent   = avg;
  document.getElementById('s-pass').textContent  = pass;
  document.getElementById('s-fail').textContent  = fail;
  document.getElementById('h-total').textContent  = students.length;
  document.getElementById('h-active').textContent = active.length;
  document.getElementById('h-avg').textContent    = avg;
}

// ── Flechas de ordenamiento ────────────────────
function updateSortArrows() {
  document.querySelectorAll('th[data-col]').forEach(th => {
    const arrow = th.querySelector('.sort-arrow');
    if (th.dataset.col === sortCol) {
      th.classList.add('sorted');
      arrow.textContent = sortDir === 1 ? ' ↑' : ' ↓';
    } else {
      th.classList.remove('sorted');
      arrow.textContent = '';
    }
  });
}
