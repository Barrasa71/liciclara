#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
VENV_PY="$SCRIPT_DIR/.venv/bin/python"

clear
echo "=================================================="
echo "   LiciClara — Actualizar Licitaciones (PLACSP)   "
echo "=================================================="
echo ""

# Prepara automáticamente el entorno Python con requests + certifi para evitar errores SSL en macOS
if [ ! -x "$VENV_PY" ]; then
  echo "⚙️  Preparando entorno Python por primera vez..."
  python3 -m venv "$SCRIPT_DIR/.venv"
  "$SCRIPT_DIR/.venv/bin/pip" install -q -r "$SCRIPT_DIR/data_pipeline/requirements.txt"
  echo ""
fi

echo "🔄 Descargando licitaciones abiertas de la PLACSP (estatal + autonómicas)..."
echo "   Esto suele tardar entre 45 y 90 segundos."
echo ""

"$VENV_PY" "$SCRIPT_DIR/data_pipeline/fetch_licitaciones.py" --max-pages 3

echo ""
echo "✅ Actualización finalizada."
echo "   Recarga LiciClara en el navegador para ver las licitaciones reales de hoy."
echo ""
read -r -p "Pulsa Enter para cerrar esta ventana..."
