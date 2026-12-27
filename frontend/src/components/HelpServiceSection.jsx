import React from 'react';
import { CheckCircle2, FileSearch, Mail, MessageCircle, Sparkles } from 'lucide-react';
import {
  CONTACTO,
  construirEnlaceEmail,
  construirEnlaceWhatsapp,
  tieneWhatsappActivo,
} from '../constants/contacto';

export function HelpServiceSection() {
  const whatsappActivo = tieneWhatsappActivo();
  const mailHref = construirEnlaceEmail();
  const waHref = construirEnlaceWhatsapp();

  return (
    <section
      id="ayuda-ofertas"
      aria-label="Servicio de ayuda con pliegos y ofertas"
      className="mt-10 scroll-mt-24 overflow-hidden rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/80 via-white to-slate-50 p-6 shadow-card sm:p-7"
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            ¿Has encontrado un contrato pero te frena el papeleo?
          </div>

          <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Te ayudamos a revisar los pliegos y preparar tu oferta
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Sabemos que los pliegos administrativos suelen tener decenas de páginas técnicas.
            Si ves una licitación que encaja con tu negocio, envíanos el expediente y te
            decimos en lenguaje claro si cumples los requisitos y cómo presentarte.
          </p>

          <ul className="mt-4 space-y-2 text-xs text-slate-700 sm:text-sm">
            <li className="flex items-start gap-2">
              <FileSearch className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <span>
                <strong>Revisión clara del pliego:</strong> requisitos, solvencia técnica,
                criterios de puntuación y plazos clave.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Apoyo con la documentación y memoria técnica:</strong> redactamos y
                ordenamos tu propuesta contigo para evitar errores de forma.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-5">
          <p className="text-sm font-semibold text-slate-900">
            Consúltanos sin compromiso
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Indícanos el número de expediente (o pulsa «¿Te ayudamos?» dentro de cualquier
            tarjeta) y te respondemos lo antes posible.
          </p>

          <div className="mt-4 flex flex-col gap-2.5">
            {whatsappActivo && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar por WhatsApp
              </a>
            )}

            <a
              href={mailHref}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition ${
                whatsappActivo
                  ? 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Mail className="h-4 w-4" />
              Escribir por correo
            </a>
          </div>

          <p className="mt-3 text-center text-[11px] text-slate-400">
            Correo directo:{' '}
            <a
              href={mailHref}
              className="font-medium text-slate-600 underline decoration-slate-300 hover:text-blue-600"
            >
              {CONTACTO.email}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
