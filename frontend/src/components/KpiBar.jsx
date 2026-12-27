import React from 'react';
import { CalendarClock, Euro, FileText } from 'lucide-react';
import { formatearTotalKpi } from '../utils/formatters';

export function KpiBar({
  totalEncontradas,
  sumaPresupuesto,
  cierranEstaSemana,
  soloEstaSemana,
  onToggleEstaSemana,
}) {
  return (
    <section
      aria-label="Resumen de licitaciones filtradas"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {/* Total encontradas */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-card">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <FileText className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">Licitaciones encontradas</p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
            {totalEncontradas}
          </p>
        </div>
      </div>

      {/* Presupuesto total aproximado */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-card">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Euro className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">Presupuesto acumulado</p>
          <p className="mt-0.5 truncate text-xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatearTotalKpi(sumaPresupuesto)}
          </p>
        </div>
      </div>

      {/* Cierran esta semana (interactivo como filtro rápido) */}
      <button
        type="button"
        onClick={onToggleEstaSemana}
        className={`flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left shadow-card transition ${
          soloEstaSemana
            ? 'border-amber-300 bg-amber-50/70 ring-2 ring-amber-200/70'
            : 'border-slate-200/80 bg-white hover:border-amber-200 hover:bg-amber-50/30'
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            soloEstaSemana ? 'bg-amber-100 text-amber-700' : 'bg-amber-50 text-amber-600'
          }`}
        >
          <CalendarClock className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Cierran esta semana</p>
            <span className="text-[11px] font-medium text-amber-700">
              {soloEstaSemana ? 'Filtro activo' : 'Filtrar'}
            </span>
          </div>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
            {cierranEstaSemana}
          </p>
        </div>
      </button>
    </section>
  );
}
