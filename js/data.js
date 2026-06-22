/* ═══════════════════════════════════════════════
   data.js
   Estado global, constantes y persistencia
═══════════════════════════════════════════════ */

// ── Constantes ─────────────────────────────────
const MATERIAS = [
  'Matemática', 'Lengua y Literatura', 'Ciencias Naturales',
  'Ciencias Sociales', 'Inglés', 'Educación Física',
  'Música', 'Arte', 'Informática', 'Religión'
];

const GRADOS = [
  '1° Primaria', '2° Primaria', '3° Primaria',
  '4° Primaria', '5° Primaria', '6° Primaria',
  '1° Secundaria', '2° Secundaria', '3° Secundaria'
];

const NOMBRES   = ['Juan','María','Carlos','Ana','Pedro','Sofía','Andrés','Valentina','Diego','Isabella','Miguel','Camila','Sebastián','Daniela','Alejandro','Gabriela','Rafael','Lucía','Fernando','Martina'];
const APELLIDOS = ['García','González','Rodríguez','López','Martínez','Hernández','Torres','Ramírez','Flores','Rojas','Morales','Jiménez','Reyes','Cruz','Ortiz','Vargas','Castillo','Díaz','Vega','Mendoza'];

// ── Estado de la aplicación ────────────────────
let students    = [];
let editId      = null;
let sortCol     = 'nombre';
let sortDir     = 1;            // 1 = ascendente, -1 = descendente
let currentPage = 1;
const PER_PAGE  = 15;
let confirmCallback = null;

// ── Funciones de datos ─────────────────────────

/** Guarda el array en localStorage */
function save() {
  localStorage.setItem('notas_students', JSON.stringify(students));
}

/** Calcula el promedio ponderado: P1×30% + P2×30% + Examen×40% */
function calcProm(p1, p2, ex) {
  return +((+p1 * 0.3 + +p2 * 0.3 + +ex * 0.4)).toFixed(1);
}

/** Devuelve la letra de calificación según el promedio */
function letraGrade(p) {
  if (p >= 90) return 'A';
  if (p >= 80) return 'B';
  if (p >= 70) return 'C';
  if (p >= 60) return 'D';
  return 'F';
}

/** Número aleatorio entero entre min y max */
function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Genera 40 alumnos de muestra si la BD está vacía */
function seedData() {
  let id = 1000;
  for (let i = 0; i < 40; i++) {
    const p1 = rnd(45, 100);
    const p2 = rnd(45, 100);
    const ex = rnd(45, 100);
    students.push({
      id:       id++,
      ci:       (10000000 + rnd(0, 89999999)).toString().slice(0, 8),
      nombre:   NOMBRES[rnd(0, NOMBRES.length - 1)],
      apellido: APELLIDOS[rnd(0, APELLIDOS.length - 1)],
      grado:    GRADOS[rnd(0, GRADOS.length - 1)],
      materia:  MATERIAS[rnd(0, MATERIAS.length - 1)],
      parcial1: p1,
      parcial2: p2,
      examen:   ex,
      promedio: calcProm(p1, p2, ex),
      obs:      '',
      activo:   true
    });
  }
  save();
}

// ── Inicialización ─────────────────────────────
(function initData() {
  const stored = localStorage.getItem('notas_students');
  if (stored) {
    students = JSON.parse(stored);
  }
  if (students.length === 0) {
    seedData();
  }
})();
