/* ═══════════════════════════════════════════════
   modal.js
   Abrir / cerrar modales, guardar alumno,
   toggle de estado y eliminación
═══════════════════════════════════════════════ */

// ── Helpers de modal ───────────────────────────
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function clearErrors()  { document.querySelectorAll('.form-group.has-error').forEach(el => el.classList.remove('has-error')); }

// ── Abrir formulario en modo INSERCIÓN ─────────
function openAdd() {
  editId = null;
  document.getElementById('modal-title').textContent = 'Nuevo Alumno';

  // Limpiar campos de texto
  ['ci', 'nombre', 'apellido', 'obs'].forEach(id => {
    document.getElementById('f-' + id).value = '';
  });
  // Limpiar selects
  ['grado', 'materia'].forEach(id => {
    document.getElementById('f-' + id).value = '';
  });
  // Limpiar notas
  ['p1', 'p2', 'exam'].forEach(id => {
    document.getElementById('f-' + id).value = '';
  });
  document.getElementById('f-prom').value = '';

  clearErrors();
  openModal('modal-alumno');
  document.getElementById('f-ci').focus();
}

// ── Abrir formulario en modo EDICIÓN ───────────
function openEdit(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;

  editId = id;
  document.getElementById('modal-title').textContent = 'Editar Alumno';

  document.getElementById('f-ci').value       = s.ci;
  document.getElementById('f-nombre').value   = s.nombre;
  document.getElementById('f-apellido').value = s.apellido;
  document.getElementById('f-grado').value    = s.grado;
  document.getElementById('f-materia').value  = s.materia;
  document.getElementById('f-p1').value       = s.parcial1;
  document.getElementById('f-p2').value       = s.parcial2;
  document.getElementById('f-exam').value     = s.examen;
  document.getElementById('f-prom').value     = s.promedio;
  document.getElementById('f-obs').value      = s.obs || '';

  clearErrors();
  openModal('modal-alumno');
}

// ── Guardar (insertar o actualizar) ────────────
function saveStudent() {
  const ci       = document.getElementById('f-ci').value.trim();
  const nombre   = document.getElementById('f-nombre').value.trim();
  const apellido = document.getElementById('f-apellido').value.trim();
  const grado    = document.getElementById('f-grado').value;
  const materia  = document.getElementById('f-materia').value;
  const p1       = document.getElementById('f-p1').value;
  const p2       = document.getElementById('f-p2').value;
  const exam     = document.getElementById('f-exam').value;
  const obs      = document.getElementById('f-obs').value.trim();

  // ── Validación ──────────────────────────────
  let ok = true;

  function markError(fieldId) {
    document.getElementById(fieldId).closest('.form-group').classList.add('has-error');
    ok = false;
  }

  if (!ci)      markError('f-ci');
  if (!nombre)  markError('f-nombre');
  if (!apellido) markError('f-apellido');
  if (!grado)   markError('f-grado');
  if (!materia) markError('f-materia');

  const validNote = v => v !== '' && +v >= 0 && +v <= 100;
  if (!validNote(p1))   markError('f-p1');
  if (!validNote(p2))   markError('f-p2');
  if (!validNote(exam)) markError('f-exam');

  if (!ok) return;

  const prom = calcProm(p1, p2, exam);

  // ── Actualizar ──────────────────────────────
  if (editId !== null) {
    const idx = students.findIndex(s => s.id === editId);
    if (idx >= 0) {
      students[idx] = {
        ...students[idx],
        ci, nombre, apellido, grado, materia,
        parcial1: +p1, parcial2: +p2, examen: +exam,
        promedio: prom, obs
      };
    }
    toast('Alumno actualizado correctamente', 'success');

  // ── Insertar ────────────────────────────────
  } else {
    const dup = students.find(s => s.ci === ci && s.materia === materia);
    if (dup) {
      toast('Ya existe un registro con ese CI y materia', 'error');
      return;
    }
    students.push({
      id:       Date.now(),
      ci, nombre, apellido, grado, materia,
      parcial1: +p1, parcial2: +p2, examen: +exam,
      promedio: prom, obs,
      activo:   true
    });
    toast('Alumno agregado correctamente', 'success');
  }

  save();
  closeModal('modal-alumno');
  render();
}

// ── Toggle de estado (activar / inactivar) ─────
function toggleStatus(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;

  const action = s.activo ? 'inactivar' : 'activar';
  showConfirm(
    (s.activo ? 'Inactivar' : 'Activar') + ' Alumno',
    `¿Deseas ${action} a <span class="confirm-name">${s.nombre} ${s.apellido}</span>?`,
    () => {
      s.activo = !s.activo;
      save();
      render();
      toast(`Alumno ${s.activo ? 'activado' : 'inactivado'}`, 'info');
    }
  );
}

// ── Eliminar ───────────────────────────────────
function confirmDelete(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;

  showConfirm(
    'Eliminar Alumno',
    `Esta acción es irreversible. ¿Eliminar a <span class="confirm-name">${s.nombre} ${s.apellido}</span>?`,
    () => {
      students = students.filter(x => x.id !== id);
      save();
      render();
      toast('Registro eliminado', 'error');
    }
  );
}

// ── Modal de confirmación ──────────────────────
function showConfirm(title, msg, cb) {
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-msg').innerHTML     = msg;
  confirmCallback = cb;
  openModal('modal-confirm');
}

// ── Auto-calcular promedio en formulario ───────
function bindPromedioCalc() {
  ['f-p1', 'f-p2', 'f-exam'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      const p1 = document.getElementById('f-p1').value;
      const p2 = document.getElementById('f-p2').value;
      const ex = document.getElementById('f-exam').value;
      if (p1 !== '' && p2 !== '' && ex !== '') {
        document.getElementById('f-prom').value = calcProm(p1, p2, ex);
      }
    });
  });
}
