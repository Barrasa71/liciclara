/**
 * Estilos visuales suaves por categoría en lenguaje natural y opciones de filtrado.
 */

export const CATEGORIAS_ESTILOS = {
  'Reformas y obras': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200/80',
    dot: 'bg-amber-500',
  },
  'Limpieza y mantenimiento': {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  'Informática y tecnología': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200/80',
    dot: 'bg-indigo-500',
  },
  Suministros: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200/80',
    dot: 'bg-sky-500',
  },
  'Hostelería y catering': {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200/80',
    dot: 'bg-rose-500',
  },
  'Transporte y logística': {
    bg: 'bg-cyan-50',
    text: 'text-cyan-800',
    border: 'border-cyan-200/80',
    dot: 'bg-cyan-500',
  },
  'Servicios profesionales': {
    bg: 'bg-violet-50',
    text: 'text-violet-800',
    border: 'border-violet-200/80',
    dot: 'bg-violet-500',
  },
  Otros: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
  },
};

export const ORDEN_CATEGORIAS = [
  'Reformas y obras',
  'Limpieza y mantenimiento',
  'Informática y tecnología',
  'Suministros',
  'Hostelería y catering',
  'Transporte y logística',
  'Servicios profesionales',
  'Otros',
];

export const OPCIONES_IMPORTE = [
  { value: 'all', label: 'Cualquier importe' },
  { value: '15000', label: 'Hasta 15.000 € (Contratos menores)' },
  { value: '50000', label: 'Hasta 50.000 €' },
  { value: '100000', label: 'Hasta 100.000 €' },
  { value: '250000', label: 'Hasta 250.000 €' },
];

export const OPCIONES_ORDEN = [
  { value: 'urgentes', label: 'Cierra antes (más urgentes)' },
  { value: 'recientes', label: 'Más recientes' },
  { value: 'mayor_importe', label: 'Mayor presupuesto' },
  { value: 'menor_importe', label: 'Menor presupuesto' },
];

export function obtenerEstiloCategoria(categoria) {
  return CATEGORIAS_ESTILOS[categoria] || CATEGORIAS_ESTILOS.Otros;
}
