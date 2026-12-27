/**
 * Utilidades de formateo en español, cálculo de plazos y normalización de texto.
 */

const formatoMonedaEntero = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const formatoMonedaCompacto = new Intl.NumberFormat('es-ES', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const formatoFechaCorta = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const formatoFechaHora = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Elimina tildes y pasa a minúsculas para búsquedas tolerantes en español.
 */
export function normalizarTextoBusqueda(texto) {
  if (!texto) return '';
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Formatea un importe en euros legible.
 */
export function formatearEuros(valor) {
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) {
    return 'Sin especificar';
  }
  return formatoMonedaEntero.format(Number(valor));
}

/**
 * Formatea una suma total grande de forma compacta para KPIs (ej. "1,2 M €" o "425.600 €").
 */
export function formatearTotalKpi(valor) {
  if (!valor || Number.isNaN(Number(valor))) return '0 €';
  const num = Number(valor);
  if (num >= 1_000_000) {
    return `${formatoMonedaCompacto.format(num)} €`;
  }
  return formatoMonedaEntero.format(num);
}

/**
 * Convierte YYYY-MM-DD a una fecha local a medianoche para evitar desfases horarios UTC.
 */
export function parsearFechaLocal(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return null;
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const [, y, m, d] = match;
  return new Date(Number(y), Number(m) - 1, Number(d));
}

export function formatearFecha(isoDate) {
  const fecha = parsearFechaLocal(isoDate);
  if (!fecha) return 'Sin fecha';
  return formatoFechaCorta.format(fecha);
}

export function formatearFechaActualizacion(isoDateTime) {
  if (!isoDateTime) return null;
  const fecha = new Date(isoDateTime);
  if (Number.isNaN(fecha.getTime())) return null;
  return formatoFechaHora.format(fecha);
}

/**
 * Calcula los días restantes hasta la fecha límite respecto al día local actual.
 * Devuelve null si no hay fecha límite.
 */
export function calcularDiasRestantes(fechaLimiteIso) {
  const limite = parsearFechaLocal(fechaLimiteIso);
  if (!limite) return null;

  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const diffMs = limite.getTime() - hoy.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Devuelve etiqueta y estilo semántico para la cuenta atrás del plazo.
 * Resalta en rojo/ámbar si quedan menos de 3 días (0, 1, 2) o 3 días exactos.
 */
export function obtenerInfoPlazo(fechaLimiteIso) {
  const dias = calcularDiasRestantes(fechaLimiteIso);

  if (dias === null) {
    return {
      dias: null,
      texto: 'Plazo por confirmar',
      nivel: 'sin_fecha',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }

  if (dias < 0) {
    return {
      dias,
      texto: 'Plazo finalizado',
      nivel: 'vencido',
      badgeClass: 'bg-slate-100 text-slate-500 border-slate-200',
    };
  }

  if (dias === 0) {
    return {
      dias,
      texto: 'Cierra hoy',
      nivel: 'critico',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
    };
  }

  if (dias === 1) {
    return {
      dias,
      texto: 'Cierra mañana',
      nivel: 'critico',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
    };
  }

  if (dias < 3) {
    return {
      dias,
      texto: `Cierra en ${dias} días`,
      nivel: 'critico',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
    };
  }

  if (dias === 3) {
    return {
      dias,
      texto: 'Cierra en 3 días',
      nivel: 'pronto',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 font-semibold',
    };
  }

  if (dias <= 7) {
    return {
      dias,
      texto: `Cierra en ${dias} días`,
      nivel: 'semana',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
    };
  }

  return {
    dias,
    texto: `Cierra en ${dias} días`,
    nivel: 'normal',
    badgeClass: 'bg-slate-50 text-slate-600 border-slate-200/90',
  };
}

/**
 * Indica si encaja en el umbral habitual de contrato menor en España
 * (≤ 15.000 € en servicios/suministros o ≤ 40.000 € en obras, sin IVA).
 */
export function esContratoMenor(licitacion) {
  if (licitacion.importe === null || licitacion.importe === undefined) return false;
  const limite = licitacion.categoria === 'Reformas y obras' ? 40000 : 15000;
  return Number(licitacion.importe) <= limite;
}
