import React from 'react';
import { Bookmark, RotateCcw, SearchX } from 'lucide-react';

export function EmptyState({
  soloGuardadas,
  hayFiltrosActivos,
  onLimpiarFiltros,
  onVerTodas,
}) {
  if (soloGuardadas && !hayFiltrosActivos) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Bookmark className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          Todavía no tienes licitaciones guardadas
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          Pulsa el icono de marcador en cualquier tarjeta para guardarla aquí. Se almacena
          en tu propio navegador sin necesidad de crear cuenta.
        </p>
        <button
          type="button"
          onClick={onVerTodas}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Explorar licitaciones abiertas
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <SearchX className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">
        No hay licitaciones que coincidan con estos filtros
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
        Prueba a ampliar el importe máximo, cambiar de provincia o borrar el texto de
        búsqueda para ver más oportunidades abiertas.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onLimpiarFiltros}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar filtros
          </button>
        )}
        {soloGuardadas && (
          <button
            type="button"
            onClick={onVerTodas}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Ver todas las licitaciones
          </button>
        )}
      </div>
    </div>
  );
}
