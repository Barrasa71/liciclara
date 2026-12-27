# LiciClara

**LiciClara** es una aplicación web ligera y gratuita pensada para **autónomos y pequeñas empresas (pymes)** que quieren encontrar contratos públicos abiertos en España sin perder tiempo navegando por la interfaz técnica de la Plataforma de Contratación del Sector Público (PLACSP).

- **Sin base de datos ni servidor backend permanente:** un script en Python descarga y limpia los datos oficiales en un único archivo `licitaciones.json`, y el frontend estático (React + Vite + Tailwind CSS) lo filtra al instante en el navegador.
- **Sin registro obligatorio:** entras, filtras y guardas tus licitaciones favoritas en el almacenamiento local (`localStorage`) de tu propio navegador.
- **Lenguaje claro:** los códigos CPV se traducen automáticamente a sectores comprensibles (*Reformas y obras*, *Limpieza y mantenimiento*, *Informática y tecnología*, *Suministros*, *Hostelería y catering*, *Transporte y logística*, *Servicios profesionales* y *Otros*).

---

## Estructura del proyecto

```text
LiciClara/
├── README.md
├── .gitignore
├── .github/
│   └── workflows/
│       └── actualizar-y-publicar.yml      # Actualización diaria PLACSP + publicación en GitHub Pages
├── vercel.json                            # Configuración lista para despliegue en Vercel
├── netlify.toml                           # Configuración lista para despliegue en Netlify
├── data_pipeline/
│   ├── fetch_licitaciones.py              # Script Python de descarga/normalización ATOM/CODICE
│   ├── requirements.txt                   # Dependencias mínimas de Python (requests)
│   └── licitaciones.json                  # Copia del JSON normalizado
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── licitaciones.json              # Archivo que consume la web directamente
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── constants/categorias.js        # Colores de categorías y opciones de filtro
        ├── utils/formatters.js            # Fechas, euros, cuenta atrás y búsqueda sin tildes
        ├── utils/exportCsv.js             # Exportación a CSV compatible con Excel en español
        ├── hooks/useLicitaciones.js       # Carga de licitaciones.json en cliente
        ├── hooks/useFavoritos.js          # Persistencia local de "Mis guardadas"
        └── components/
            ├── Header.jsx
            ├── KpiBar.jsx
            ├── FilterBar.jsx
            ├── LicitacionCard.jsx
            ├── LicitacionDetailModal.jsx
            ├── EmptyState.jsx
            └── Footer.jsx
```

---

## Inicio rápido con doble clic (macOS)

En la carpeta raíz del proyecto tienes dos ejecutables listos para abrir desde **Finder**:

- **`Abrir LiciClara.command`**: haz doble clic para arrancar la aplicación y abrirla automáticamente en tu navegador (`http://localhost:5173`).
- **`Actualizar Datos.command`**: haz doble clic cuando quieras refrescar `licitaciones.json` con el feed oficial de la PLACSP.

> Si la primera vez macOS bloquea el archivo por seguridad, haz **clic derecho → Abrir** una sola vez.

---

## Requisitos previos

Antes de empezar, asegúrate de tener instalado en tu equipo:

1. **Python 3.9 o superior** (comprueba con `python3 --version`).
2. **Node.js 18 o superior** y **npm** (comprueba con `node -v` y `npm -v`).

---

## Paso 1: Configurar y ejecutar el script de datos (`/data_pipeline`)

Abre una terminal en la carpeta raíz del proyecto (`LiciClara`).

### 1.1. Crear un entorno virtual e instalar dependencias (recomendado)

En **macOS / Linux**:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r data_pipeline/requirements.txt
```

En **Windows (PowerShell)**:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r data_pipeline/requirements.txt
```

> Nota: Si en algún momento ejecutas el script sin `requests` instalado, el script usa automáticamente la librería estándar `urllib.request` como respaldo.

### 1.2. Opción A — Modo demostración (`--demo`)

Genera al instante **24 licitaciones realistas** de distintas provincias, importes y sectores con fechas vigentes respecto al día de hoy (ideal para probar la aplicación sin depender de la conexión con la PLACSP):

```bash
python3 data_pipeline/fetch_licitaciones.py --demo
```

El script guarda automáticamente el resultado en:
- `data_pipeline/licitaciones.json`
- `frontend/public/licitaciones.json`

### 1.3. Opción B — Descarga real desde el feed oficial de la PLACSP

Descarga las licitaciones abiertas del feed oficial ATOM/XML (estándar CODICE) de la Plataforma de Contratación del Sector Público:

```bash
python3 data_pipeline/fetch_licitaciones.py --max-pages 5
```

Parámetros útiles disponibles:

| Parámetro | Descripción | Valor por defecto |
| --- | --- | --- |
| `--demo` | Genera 24 licitaciones realistas sin consultar internet | Desactivado |
| `--max-pages N` | Número de páginas del feed ATOM a recorrer | `3` |
| `--feed-url URL` | Permite usar otro feed ATOM oficial de la PLACSP (ej. contratos menores) | Feed perfiles contratante (`sindicacion_643`) |
| `--timeout SEG` | Tiempo máximo de espera por petición HTTP | `25` |
| `--output RUTA` | Guarda el JSON únicamente en la ruta especificada | `data_pipeline/` y `frontend/public/` |
| `--no-fallback` | Falla con código de error `1` si el feed oficial no responde, sin sobreescribir con datos demo | Desactivado (activa fallback seguro) |

---

## Paso 2: Instalar y arrancar el frontend (`/frontend`)

Desde la carpeta raíz del proyecto:

```bash
cd frontend
npm install
npm run dev
```

Verás en la terminal una dirección local, normalmente:

```text
http://localhost:5173
```

Ábrela en tu navegador. Ya puedes buscar, filtrar, guardar licitaciones en favoritos y exportar los resultados filtrados a CSV para abrirlos directamente en Excel.

### Generar la versión optimizada para producción (archivos estáticos)

Si quieres desplegar LiciClara en **Netlify, Vercel, GitHub Pages, Cloudflare Pages** o cualquier servidor estático:

```bash
cd frontend
npm run build
```

Los archivos finales listos para publicar quedarán en `frontend/dist/`. Puedes probar esa build localmente con:

```bash
npm run preview
```

---

## Paso 3: Programar una actualización diaria automática

Tienes dos formas sencillas de mantener `licitaciones.json` actualizado cada mañana sin intervención manual:

### Opción 1: GitHub Pages + GitHub Actions (100 % gratis y todo automático)

El repositorio ya incluye el flujo completo en:

```text
.github/workflows/actualizar-y-publicar.yml
```

Cada mañana a las **07:15 UTC** (08:15/09:15 hora española), GitHub descarga automáticamente las licitaciones abiertas reales de la PLACSP (feed estatal/local + plataformas autonómicas), compila la web y la publica gratis en `https://<tu-usuario>.github.io/<tu-repositorio>/`.

**Cómo activarlo en 4 pasos:**

1. Crea un repositorio nuevo en GitHub (por ejemplo `liciclara`) y sube esta carpeta a la rama `main`.
2. Ve a **Settings → Actions → General → Workflow permissions** y marca **Read and write permissions** (pulsa *Save*).
3. Ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
4. Ve a la pestaña **Actions → Actualizar datos y publicar LiciClara → Run workflow** para lanzar la primera actualización y publicación inmediata.

> También puedes conectar el mismo repositorio a **Vercel** (`vercel.json` incluido) o **Netlify** (`netlify.toml` incluido) si prefieres usar tu propio dominio personalizado.

### Opción 2: `cron` en macOS o Linux (si lo ejecutas en tu ordenador o servidor)

1. Abre el editor de tareas programadas:

```bash
crontab -e
```

2. Añade la siguiente línea para actualizar todos los días a las **08:00** (sustituye `/RUTA/AL/PROYECTO` por tu ruta real):

```cron
0 8 * * * cd /RUTA/AL/PROYECTO && /RUTA/AL/PROYECTO/.venv/bin/python data_pipeline/fetch_licitaciones.py --max-pages 5 --no-fallback >> /RUTA/AL/PROYECTO/data_pipeline/cron.log 2>&1
```

3. Guarda y cierra. Puedes comprobar que está activo ejecutando:

```bash
crontab -l
```

---

## Funcionalidades principales de LiciClara

- **Búsqueda instantánea sin tildes:** busca por título, organismo, municipio, provincia, resumen o número de expediente.
- **Filtros pensados para pymes:**
  - **Provincia / Zona** (incluyendo "Todas las provincias").
  - **Sector en lenguaje normal** (traducción automática de códigos CPV).
  - **Importe máximo** (*Hasta 15.000 € - Contratos menores*, *Hasta 50.000 €*, *Hasta 100.000 €*, *Hasta 250.000 €*).
  - **Filtro rápido "Cierran esta semana"** desde la barra de KPIs superior.
  - **Ordenación:** más urgentes primero, más recientes, mayor presupuesto o menor presupuesto.
- **Tarjetas legibles en 10 segundos:** categoría con color suave, cuenta atrás visual (resaltada en rojo/ámbar si quedan menos de 3 días), presupuesto destacado con indicador de contrato menor, organismo, ubicación, modal de detalle completo y enlace directo al expediente oficial.
- **Favoritos locales (`Mis guardadas`):** persistidos en `localStorage` con sincronización entre pestañas.
- **Exportación a CSV para Excel en español:** incluye BOM UTF-8 y separador `;` para que Excel reconozca tildes, `ñ` y columnas automáticamente.
