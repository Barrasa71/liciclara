#!/usr/bin/env bash
set -euo pipefail

# Asegura que node, npm y python3 estén disponibles al abrir desde Finder
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

# Si el usuario usa nvm, cargamos su versión por defecto si node aún no está en PATH
if ! command -v node >/dev/null 2>&1 && [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck source=/dev/null
  source "$HOME/.nvm/nvm.sh"
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
DATA_FILE="$FRONTEND_DIR/public/licitaciones.json"
URL="http://localhost:5173"

clear
echo "=================================================="
echo "   LiciClara — Buscador de Licitaciones Públicas  "
echo "=================================================="
echo ""

if ! command -v npm >/dev/null 2>&1; then
  echo "❌ No se encontró Node.js / npm en tu Mac."
  echo "   Instálalo desde https://nodejs.org y vuelve a intentarlo."
  echo ""
  read -r -p "Pulsa Enter para cerrar..."
  exit 1
fi

# 1. Si no existe aún licitaciones.json, generamos el conjunto demo automáticamente
if [ ! -f "$DATA_FILE" ]; then
  echo "📄 Generando datos iniciales de ejemplo..."
  python3 "$SCRIPT_DIR/data_pipeline/fetch_licitaciones.py" --demo
  echo ""
fi

# 2. Si faltan las dependencias del frontend, las instalamos automáticamente
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  echo "📦 Instalando dependencias por primera vez..."
  (cd "$FRONTEND_DIR" && npm install)
  echo ""
fi

# 3. Si ya hay un servidor corriendo en el puerto 5173, solo abrimos el navegador
if lsof -iTCP:5173 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "✅ LiciClara ya estaba en marcha. Abriendo $URL ..."
  open "$URL"
  sleep 2
  exit 0
fi

echo "🚀 Arrancando LiciClara en $URL ..."
echo "   (Deja esta ventana abierta mientras uses la aplicación."
echo "    Para cerrarla, cierra esta ventana o pulsa Ctrl + C.)"
echo ""

# Abre el navegador en cuanto el servidor local esté escuchando
(
  for _ in $(seq 1 30); do
    if lsof -iTCP:5173 -sTCP:LISTEN >/dev/null 2>&1; then
      open "$URL"
      exit 0
    fi
    sleep 0.5
  done
) &

cd "$FRONTEND_DIR"
npm run dev -- --port 5173 --strictPort
