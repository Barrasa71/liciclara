import React from 'react';
import { Building2, CheckCircle2, HelpCircle } from 'lucide-react';

export function InfoSection() {
  return (
    <section
      aria-label="Guía rápida sobre contratación pública para pymes"
      className="mt-10 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"
    >
      <div className="flex items-center gap-2 text-slate-900">
        <HelpCircle className="h-5 w-5 text-blue-600" />
        <h3 className="text-base font-bold tracking-tight sm:text-lg">
          ¿Primera vez mirando contratos públicos? Lo esencial en 1 minuto
        </h3>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-slate-50/80 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Building2 className="h-4 w-4 text-blue-600" />
            ¿A quién va dedicada LiciClara?
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            A <strong>autónomos, microempresas y pymes</strong> de cualquier sector
            (reformas, limpieza, informática, diseño, formación, suministros, catering,
            transporte…) que quieren encontrar clientes públicos solventes sin perder horas
            en portales técnicos.
          </p>
        </div>

        <div className="rounded-xl bg-slate-50/80 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ¿Por qué fijarte en los «Contratos menores»?
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Son contratos de hasta <strong>15.000 €</strong> en servicios o suministros (y
            hasta <strong>40.000 €</strong> en obras, sin IVA). Tienen una tramitación mucho
            más ágil y menos requisitos administrativos: son la mejor puerta de entrada si
            nunca has licitado.
          </p>
        </div>

        <div className="rounded-xl bg-slate-50/80 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <HelpCircle className="h-4 w-4 text-amber-600" />
            ¿Qué hace falta para presentarse?
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Estar dado de alta como autónomo o empresa, al corriente con Hacienda y Seguridad
            Social, y disponer de certificado digital. En cada tarjeta tienes el botón{' '}
            <strong>Ver expediente oficial</strong> para consultar los pliegos exactos en la
            plataforma del Estado.
          </p>
        </div>
      </div>
    </section>
  );
}
