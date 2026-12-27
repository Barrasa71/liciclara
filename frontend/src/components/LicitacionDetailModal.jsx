import React, { useEffect } from 'react';
import {
  Bookmark,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  Hash,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  Tag,
  X,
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

export function LicitacionDetailModal({
  licitacion,
  esFavorito,
  onToggleFavorito,
  onClose,
}) {
  useEffect(() => {
    if (!licitacion) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [licitacion, onClose]);

  if (!licitacion) return null;

  const estiloCat = obtenerEstiloCategoria(licitacion.categoria);
  const plazo = obtenerInfoPlazo(licitacion.fecha_limite);
  const contratoMenor = esContratoMenor(licitacion);
  const whatsappActivo = tieneWhatsappActivo();
  const mailHref = construirEnlaceEmail(licitacion);
  const waHref = construirEnlaceWhatsapp(licitacion);
  const importeTexto =
    licitacion.importe !== null && licitacion.importe !== undefined
      ? formatearEuros(licitacion.importe)
      : licitacion.importe_formateado || 'Sin especificar';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detalle-licitacion-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra superior */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${estiloCat.bg} ${estiloCat.text} ${estiloCat.border}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${estiloCat.dot}`} />
              {licitacion.categoria}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${plazo.badgeClass}`}
            >
              <Clock className="h-3.5 w-3.5" />
              {plazo.texto}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="space-y-5 px-6 py-5">
          <div>
            <h2
              id="detalle-licitacion-titulo"
              className="text-lg font-bold leading-snug text-slate-900 sm:text-xl"
            >
              {licitacion.titulo}
            </h2>
            {licitacion.resumen && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {licitacion.resumen}
              </p>
            )}
          </div>

          {/* Destacado de presupuesto */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Presupuesto base de licitación
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {importeTexto}
                </span>
                {licitacion.importe !== null && licitacion.importe !== undefined && (
                  <span className="text-xs text-slate-500">
                    {licitacion.iva_incluido ? '(IVA incluido)' : '(sin IVA)'}
                  </span>
                )}
              </div>
            </div>
            {contratoMenor && (
              <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Importe en tramo de contrato menor
              </span>
            )}
          </div>

          {/* Ficha estructurada */}
          <dl className="grid grid-cols-1 gap-3.5 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-white p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                Órgano de contratación
              </dt>
              <dd className="mt-1 font-medium text-slate-900">{licitacion.organismo}</dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                Ubicación
              </dt>
              <dd className="mt-1 font-medium text-slate-900">
                {licitacion.municipio
                  ? `${licitacion.municipio} (${licitacion.provincia})`
                  : licitacion.provincia}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Hash className="h-3.5 w-3.5 text-slate-400" />
                Nº de expediente
              </dt>
              <dd className="mt-1 font-mono text-xs font-semibold text-slate-800">
                {licitacion.id}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Fechas clave
              </dt>
              <dd className="mt-1 space-y-0.5 text-xs text-slate-700">
                <div>Publicada: {formatearFecha(licitacion.fecha_publicacion)}</div>
                <div className="font-semibold text-slate-900">
                  Límite:{' '}
                  {licitacion.fecha_limite
                    ? formatearFecha(licitacion.fecha_limite)
                    : 'Consultar en el expediente'}
                </div>
              </dd>
            </div>
          </dl>

          {/* Códigos CPV */}
          {Array.isArray(licitacion.cpv) && licitacion.cpv.length > 0 && (
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                Códigos CPV oficiales asociados
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {licitacion.cpv.map((codigo) => (
                  <span
                    key={codigo}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-700"
                  >
                    {codigo}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bloque contextual de ayuda con el pliego */}
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-4">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  ¿Necesitas ayuda para revisar este pliego o presentar la oferta?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Escríbenos con los datos de este expediente ya rellenados y te orientamos
                  sin compromiso sobre requisitos, solvencia y documentación.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {whatsappActivo && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Consultar por WhatsApp
                    </a>
                  )}
                  <a
                    href={mailHref}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Consultar por correo
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pie del modal */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={() => onToggleFavorito(licitacion.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              esFavorito
                ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${esFavorito ? 'fill-current' : ''}`} />
            {esFavorito ? 'Guardada en favoritos' : 'Guardar licitación'}
          </button>

          <a
            href={licitacion.url_oficial}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Ver expediente oficial
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
