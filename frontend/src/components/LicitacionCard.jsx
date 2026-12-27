import React from 'react';
import {
  Bookmark,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  Info,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { obtenerEstiloCategoria } from '../constants/categorias';
import {
  construirEnlaceEmail,
  construirEnlaceWhatsapp,
  tieneWhatsappActivo,
} from '../constants/contacto';
import {
  esContratoMenor,
  formatearEuros,
  formatearFecha,
  obtenerInfoPlazo,
} from '../utils/formatters';

export function LicitacionCard({
  licitacion,
  esFavorito,
  onToggleFavorito,
  onVerDetalle,
}) {
  const estiloCat = obtenerEstiloCategoria(licitacion.categoria);
  const plazo = obtenerInfoPlazo(licitacion.fecha_limite);
  const contratoMenor = esContratoMenor(licitacion);
  const whatsappActivo = tieneWhatsappActivo();
  const enlaceAyudaHref = whatsappActivo
    ? construirEnlaceWhatsapp(licitacion)
    : construirEnlaceEmail(licitacion);

  const importeTexto =
    licitacion.importe !== null && licitacion.importe !== undefined
      ? formatearEuros(licitacion.importe)
      : licitacion.importe_formateado || 'Sin especificar';

  const ubicacion =
    licitacion.municipio &&
    licitacion.municipio.toLowerCase() !== licitacion.provincia.toLowerCase()
      ? `${licitacion.municipio}, ${licitacion.provincia}`
      : licitacion.provincia;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card-hover">
      <div>
        {/* Cabecera: Categoría + Cuenta atrás + Favorito */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${estiloCat.bg} ${estiloCat.text} ${estiloCat.border}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${estiloCat.dot}`} />
              {licitacion.categoria}
            </span>

            <span
              title={
                licitacion.fecha_limite
                  ? `Fecha límite: ${formatearFecha(licitacion.fecha_limite)}`
                  : 'Fecha límite no indicada en el feed'
              }
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${plazo.badgeClass}`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {plazo.texto}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorito(licitacion.id)}
            aria-label={
              esFavorito ? 'Quitar de mis guardadas' : 'Guardar licitación en favoritos'
            }
            aria-pressed={esFavorito}
            title={esFavorito ? 'Quitar de guardadas' : 'Guardar para revisar luego'}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
              esFavorito
                ? 'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100'
                : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${esFavorito ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Título */}
        <h2 className="mt-3.5 text-base font-semibold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => onVerDetalle(licitacion)}
            className="text-left transition hover:text-blue-700 focus:outline-none focus:underline"
          >
            {licitacion.titulo}
          </button>
        </h2>

        {/* Resumen breve */}
        {licitacion.resumen && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {licitacion.resumen}
          </p>
        )}

        {/* Organismo y ubicación */}
        <dl className="mt-4 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-start gap-2">
            <dt className="sr-only">Organismo</dt>
            <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <dd className="line-clamp-2 font-medium text-slate-700">
              {licitacion.organismo}
            </dd>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Ubicación</dt>
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <dd>{ubicacion}</dd>
            </div>
            {licitacion.fecha_limite && (
              <div className="flex items-center gap-1.5 text-slate-500">
                <dt className="sr-only">Fecha límite</dt>
                <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <dd>Hasta el {formatearFecha(licitacion.fecha_limite)}</dd>
              </div>
            )}
          </div>
        </dl>
      </div>

      {/* Pie destacado: Presupuesto + Acciones */}
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Presupuesto
            </span>
            {contratoMenor && (
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                Contrato menor
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
              {importeTexto}
            </span>
            {licitacion.importe !== null && licitacion.importe !== undefined && (
              <span className="text-[11px] text-slate-400">
                {licitacion.iva_incluido ? 'IVA inc.' : 'sin IVA'}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={enlaceAyudaHref}
            target={whatsappActivo ? '_blank' : undefined}
            rel={whatsappActivo ? 'noopener noreferrer' : undefined}
            title="Consúltanos si necesitas ayuda para revisar el pliego o preparar esta oferta"
            className="inline-flex items-center gap-1 rounded-xl border border-blue-200/80 bg-blue-50/70 px-2.5 py-2 text-xs font-medium text-blue-700 transition hover:border-blue-300 hover:bg-blue-100/70"
          >
            {whatsappActivo ? (
              <MessageCircle className="h-3.5 w-3.5" />
            ) : (
              <Mail className="h-3.5 w-3.5" />
            )}
            ¿Te ayudamos?
          </a>

          <button
            type="button"
            onClick={() => onVerDetalle(licitacion)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <Info className="h-3.5 w-3.5" />
            Detalle
          </button>

          <a
            href={licitacion.url_oficial}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/25"
          >
            Ver expediente oficial
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
