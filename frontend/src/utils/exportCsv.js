/**
 * Exportación directa a CSV compatible con Microsoft Excel en configuración española
 * (codificación UTF-8 con BOM y separador de columnas punto y coma ';').
 */

function escaparCeldaCsv(valor) {
  if (valor === null || valor === undefined) return '';
  const texto = String(valor).replace(/\r?\n/g, ' ').trim();
  if (texto.includes(';') || texto.includes('"') || texto.includes('\n')) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

export function exportarLicitacionesCsv(licitaciones, sufijo = 'licitaciones') {
  if (!Array.isArray(licitaciones) || licitaciones.length === 0) {
    return;
  }

  const encabezados = [
    'Expediente',
    'Título',
    'Categoría',
    'Organismo',
    'Municipio',
    'Provincia',
    'Importe (EUR)',
    'Importe formateado',
    'Fecha publicación',
    'Fecha límite',
    'CPV',
    'Resumen',
    'URL oficial',
  ];

  const filas = licitaciones.map((item) => {
    const importeExcel =
      item.importe !== null && item.importe !== undefined
        ? String(item.importe).replace('.', ',')
        : '';

    return [
      item.id,
      item.titulo,
      item.categoria,
      item.organismo,
      item.municipio || '',
      item.provincia,
      importeExcel,
      item.importe_formateado || '',
      item.fecha_publicacion || '',
      item.fecha_limite || '',
      Array.isArray(item.cpv) ? item.cpv.join(', ') : '',
      item.resumen || '',
      item.url_oficial || '',
    ]
      .map(escaparCeldaCsv)
      .join(';');
  });

  // BOM UTF-8 (\uFEFF) para que Excel en español respete tildes, ñ y el símbolo €
  const contenidoCsv = `\uFEFF${encabezados.map(escaparCeldaCsv).join(';')}\r\n${filas.join('\r\n')}`;

  const blob = new Blob([contenidoCsv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const hoy = new Date().toISOString().slice(0, 10);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `liciclara_${sufijo}_${hoy}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}
