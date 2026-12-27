import React from 'react';
import {
  BookmarkCheck,
  Briefcase,
  ChevronUp,
  Clock,
  ExternalLink,
  Filter,
  Laptop,
  Sparkles,
  Wrench,
} from 'lucide-react';

export function HeroIntro({ onAplicarAtajo, onOcultar }) {
  const atajos = [
    {
      id: 'menores',
      label: 'Contratos menores (≤ 15.000 €)',
      descripcion: 'Menos papeleo',
      icon: Sparkles,
      accion: { importeMax: '15000', categoria: 'all', soloEstaSemana: false },
    },
    {
      id: 'digital',
      label: 'Informática y tecnología',
      descripcion: 'Webs, software, soporte',
      icon: Laptop,
      accion: { categoria: 'Informática y tecnología', importeMax: 'all', soloEstaSemana: false },
    },
    {
      id: 'obras',
      label: 'Reformas y obras',
      descripcion: 'Trabajos locales',
      icon: Wrench,
      accion: { categoria: 'Reformas y obras', importeMax: 'all', soloEstaSemana: false },
    },
    {
      id: 'profesionales',
      label: 'Servicios profesionales',
      descripcion: 'Formación, diseño, consultoría',
      icon: Briefcase,
      accion: { categoria: 'Servicios profesionales', importeMax: 'all', soloEstaSemana: false },
    },
    {
      id: 'urgentes',
      label: 'Cierran esta semana',
      descripcion: 'Últimos días',
      icon: Clock,
      accion: { soloEstaSemana: true, categoria: 'all', importeMax: 'all' },
    },
  ];

  return (
    <section
      aria-label="Presentación de LiciClara"
      className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50/40 to-slate-50 p-5 shadow-card sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            Para autónomos, pymes y profesionales en España
          </div>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Trabaja para administraciones públicas sin pelearte con su web
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Cada día ayuntamientos, colegios, hospitales y organismos públicos publican
            contratos abiertos a cualquier autónomo o pequeña empresa.{' '}
            <strong className="font-semibold text-slate-800">LiciClara</strong> traduce la
            Plataforma de Contratación oficial a un lenguaje claro para que encuentres
            oportunidades reales en menos de un minuto.
          </p>
        </div>

        <button
          type="button"
          onClick={onOcultar}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-slate-300 hover:text-slate-800"
        >
          Ocultar introducción
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 3 pasos sencillos */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-3 rounded-xl border border-slate-200/70 bg-white/90 p-3.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Filter className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">1. Filtra en lenguaje normal</p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Elige tu provincia, tu sector (sin códigos CPV crípticos) y el presupuesto que
              puedes asumir.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-slate-200/70 bg-white/90 p-3.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <BookmarkCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">2. Guarda las que te encajan</p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Marca tus favoritas en tu navegador sin crear cuenta o exporta tu selección a
              Excel (CSV).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-slate-200/70 bg-white/90 p-3.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <ExternalLink className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">3. Ve directo al expediente</p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Abre en un clic el enlace oficial para descargar los pliegos y presentar tu
              oferta a tiempo.
            </p>
          </div>
        </div>
      </div>

      {/* Atajos rápidos por perfil */}
      <div className="mt-5 border-t border-slate-200/70 pt-4">
        <p className="text-xs font-medium text-slate-500">
          Prueba un filtro rápido según lo que buscas:
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {atajos.map((atajo) => {
            const Icon = atajo.icon;
            return (
              <button
                key={atajo.id}
                type="button"
                onClick={() => onAplicarAtajo(atajo.accion)}
                className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs transition hover:border-blue-300 hover:bg-blue-50/60"
              >
                <Icon className="h-3.5 w-3.5 text-blue-600" />
                <span className="font-semibold text-slate-800 group-hover:text-blue-800">
                  {atajo.label}
                </span>
                <span className="hidden text-slate-400 sm:inline">· {atajo.descripcion}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
