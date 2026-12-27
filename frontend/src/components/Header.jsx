import React from 'react';
import { Bookmark, Clock, Download, FileCheck2, HelpCircle, Mail } from 'lucide-react';
import { formatearFechaActualizacion } from '../utils/formatters';

export function Header({
  meta,
  soloGuardadas,
  onCambiarVista,
  totalGuardadas,
  totalFiltradas,
  onExportarCsv,
  mostrarIntro,
  onToggleIntro,
}) {
  const fechaActualizada = formatearFechaActualizacion(meta?.generadoEn);
  const esDemo = meta?.fuente === 'demo' || meta?.fuente === 'demo_fallback';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Marca */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <FileCheck2 className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                LiciClara
              </h1>
              {esDemo ? (
                <span
                  title="Datos de ejemplo realistas generados por el script en modo --demo"
                  className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
                >
                  Datos demo
                </span>
              ) : meta?.fuente ? (
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  Feed oficial PLACSP
                </span>
              ) : null}
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">
              Contratos públicos abiertos en España, sin tecnicismos ni registro
            </p>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="flex items-center gap-2 sm:gap-3">
          {fechaActualizada && (
            <span className="hidden items-center gap-1.5 text-xs text-slate-500 xl:inline-flex">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Actualizado: {fechaActualizada}
            </span>
          )}

          {!mostrarIntro && (
            <button
              type="button"
              onClick={onToggleIntro}
              title="Mostrar explicación de para qué sirve LiciClara"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-700"
            >
              <HelpCircle className="h-4 w-4 text-blue-600" />
              <span className="hidden md:inline">¿Para qué sirve?</span>
            </button>
          )}

          <a
            href="#ayuda-ofertas"
            title="¿Necesitas ayuda con un pliego o una oferta?"
            className="hidden items-center gap-1.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100/70 lg:inline-flex"
          >
            <Mail className="h-3.5 w-3.5" />
            ¿Ayuda con un pliego?
          </a>

          {/* Pestañas Todas / Mis guardadas */}
          <nav
            aria-label="Vista de licitaciones"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1"
          >
            <button
              type="button"
              onClick={() => onCambiarVista(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:text-sm ${
                !soloGuardadas
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas
            </button>
            <button
              type="button"
              onClick={() => onCambiarVista(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:text-sm ${
                soloGuardadas
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  soloGuardadas ? 'fill-blue-600 text-blue-600' : 'text-slate-400'
                }`}
              />
              <span>Mis guardadas</span>
              {totalGuardadas > 0 && (
                <span
                  className={`ml-0.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                    soloGuardadas
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {totalGuardadas}
                </span>
              )}
            </button>
          </nav>

          {/* Botón Exportar CSV */}
          <button
            type="button"
            onClick={onExportarCsv}
            disabled={totalFiltradas === 0}
            title="Exportar los resultados actuales a CSV compatible con Excel"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
