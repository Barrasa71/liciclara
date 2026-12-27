import React from 'react';
import { ArrowUpDown, MapPin, RotateCcw, Search, SlidersHorizontal, Tag, Wallet, X } from 'lucide-react';
import { OPCIONES_IMPORTE, OPCIONES_ORDEN } from '../constants/categorias';

export function FilterBar({
  busqueda,
  onBusquedaChange,
  provincia,
  onProvinciaChange,
  provinciasDisponibles,
  categoria,
  onCategoriaChange,
  categoriasDisponibles,
  importeMax,
  onImporteMaxChange,
  orden,
  onOrdenChange,
  soloEstaSemana,
  onToggleEstaSemana,
  hayFiltrosActivos,
  onLimpiarFiltros,
}) {
  return (
    <section
      aria-label="Filtros de búsqueda"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-5"
    >
      {/* Buscador principal */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => onBusquedaChange(e.target.value)}
          placeholder="Buscar por título, organismo, municipio o nº de expediente (ej. reformas, limpieza, Madrid...)"
          aria-label="Buscar licitaciones por texto libre"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-11 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
        />
        {busqueda && (
          <button
            type="button"
            onClick={() => onBusquedaChange('')}
            aria-label="Borrar búsqueda"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Selectores */}
      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Provincia / Zona */}
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            Provincia / Zona
          </span>
          <select
            value={provincia}
            onChange={(e) => onProvinciaChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="all">Todas las provincias</option>
            {provinciasDisponibles.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </label>

        {/* Sector en lenguaje normal */}
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Tag className="h-3.5 w-3.5 text-slate-400" />
            Sector
          </span>
          <select
            value={categoria}
            onChange={(e) => onCategoriaChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="all">Todos los sectores</option>
            {categoriasDisponibles.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        {/* Importe máximo */}
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Wallet className="h-3.5 w-3.5 text-slate-400" />
            Importe máximo
          </span>
          <select
            value={importeMax}
            onChange={(e) => onImporteMaxChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          >
            {OPCIONES_IMPORTE.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        {/* Ordenación */}
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            Ordenar por
          </span>
          <select
            value={orden}
            onChange={(e) => onOrdenChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          >
            {OPCIONES_ORDEN.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Chips de filtros activos */}
      {hayFiltrosActivos && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros activos:
          </span>

          {busqueda.trim() && (
            <button
              type="button"
              onClick={() => onBusquedaChange('')}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
            >
              “{busqueda.trim()}”
              <X className="h-3 w-3" />
            </button>
          )}

          {provincia !== 'all' && (
            <button
              type="button"
              onClick={() => onProvinciaChange('all')}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
            >
              {provincia}
              <X className="h-3 w-3" />
            </button>
          )}

          {categoria !== 'all' && (
            <button
              type="button"
              onClick={() => onCategoriaChange('all')}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
            >
              {categoria}
              <X className="h-3 w-3" />
            </button>
          )}

          {importeMax !== 'all' && (
            <button
              type="button"
              onClick={() => onImporteMaxChange('all')}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
            >
              Hasta {Number(importeMax).toLocaleString('es-ES')} €
              <X className="h-3 w-3" />
            </button>
          )}

          {soloEstaSemana && (
            <button
              type="button"
              onClick={onToggleEstaSemana}
              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
            >
              Cierra esta semana
              <X className="h-3 w-3" />
            </button>
          )}

          <button
            type="button"
            onClick={onLimpiarFiltros}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpiar filtros
          </button>
        </div>
      )}
    </section>
  );
}
