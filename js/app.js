/* ═══════════════════════════════════════════════
   app.js
   Utilidades globales (toasts) e inicialización
   Este archivo se carga último
═══════════════════════════════════════════════ */

// ── Toast notifications ────────────────────────
const TOAST_ICONS = {
  success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>`,
  error:   `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>`,
  info:    `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>`
};

/**
 * Muestra una notificación flotante.
 * @param {string} msg   - Texto del mensaje
 * @param {'success'|'error'|'info'} type
 * @param {number} [duration=3200] - Milisegundos antes de desaparecer
 */
function toast(msg, type = 'info', duration = 3200) {
  const el       = document.createElement('div');
  el.className   = `toast ${type}`;
  el.innerHTML   = TOAST_ICONS[type] + `<span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), duration);
}

// ── Arranque de la aplicación ──────────────────
// render() se llama aquí directamente porque
// data.js ya cargó los estudiantes al importarse.
render();
