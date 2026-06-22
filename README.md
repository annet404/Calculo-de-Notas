# 📚 NotasPro — Sistema de Calificaciones

Aplicación web para gestión de calificaciones estudiantiles.
Sin backend ni base de datos — corre 100% en el navegador.

---

## Estructura del proyecto

```
calificaciones/
│
├── index.html              ← Página principal (solo HTML, sin lógica)
│
├── css/
│   ├── variables.css       ← Tokens de diseño (colores, fuentes, radios)
│   ├── base.css            ← Reset, inputs, botones, badges, toasts
│   ├── layout.css          ← Header, main, stats-grid, barra de control
│   ├── table.css           ← Tabla de datos y paginación
│   ├── modal.css           ← Modales y formulario
│   ├── components.css      ← Componentes extra (reservado)
│   └── responsive.css      ← Media queries para tablet y móvil
│
├── js/
│   ├── data.js             ← Estado global, constantes, localStorage
│   ├── render.js           ← Pintado de tabla, stats y paginación
│   ├── modal.js            ← CRUD: insertar, editar, toggle, eliminar
│   ├── export.js           ← Exportar a CSV, Excel y PDF
│   ├── events.js           ← Todos los event listeners
│   └── app.js              ← Toasts e inicialización
│
└── README.md
```

---

## Funcionalidades

| Función         | Descripción                                               |
|-----------------|-----------------------------------------------------------|
| Inserción       | Formulario con validación, CI + materia únicos            |
| Búsqueda        | Filtro en tiempo real por nombre, CI o materia            |
| Filtros         | Por grado, estado y letra de calificación                 |
| Edición         | Abre el formulario con datos cargados                     |
| Inactivación    | Oculta visualmente sin borrar el registro                 |
| Eliminación     | Con modal de confirmación                                 |
| Ordenamiento    | Clic en cualquier encabezado de columna                   |
| Paginación      | 15 registros por página                                   |
| Exportar CSV    | Con BOM para compatibilidad con Excel en Windows          |
| Exportar Excel  | Ancho de columnas automático con SheetJS                  |
| Exportar PDF    | Landscape A4 con jsPDF, exporta el filtro activo          |
| Persistencia    | localStorage — los datos sobreviven al cerrar el navegador|

---

## Fórmula de calificación

```
Promedio = (Parcial1 × 30%) + (Parcial2 × 30%) + (Examen × 40%)
```

| Letra | Rango    |
|-------|----------|
| A     | 90 – 100 |
| B     | 80 – 89  |
| C     | 70 – 79  |
| D     | 60 – 69  |
| F     | 0 – 59   |

---

## Cómo usar

1. Abrir `index.html` en el navegador (doble clic)
2. O instalar la extensión **Live Server** en VS Code y hacer clic derecho → *Open with Live Server*

### Publicar en GitHub Pages

1. Subir toda la carpeta al repositorio
2. Ir a **Settings → Pages**
3. Seleccionar rama `main` y carpeta `/root`
4. La URL pública será: `https://tu-usuario.github.io/nombre-repo/`

---

## Librerías externas (CDN)

| Librería | Versión | Uso          |
|----------|---------|--------------|
| jsPDF    | 2.5.1   | Exportar PDF |
| SheetJS  | 0.18.5  | Exportar XLSX|

No requieren instalación — se cargan desde CDN en línea.
