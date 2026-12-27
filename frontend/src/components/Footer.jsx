import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-14 border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-medium text-slate-700">
            LiciClara · Datos abiertos de contratación pública en España
          </p>
          <p>
            Fuente oficial:{' '}
            <a
              href="https://contrataciondelsectorpublico.gob.es"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-blue-600 hover:underline"
            >
              Plataforma de Contratación del Sector Público (PLACSP)
              <ExternalLink className="h-3 w-3" />
            </a>
            . Verifica siempre los pliegos en el expediente oficial antes de presentar oferta.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-slate-600">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Sin registro · Favoritos guardados solo en tu navegador</span>
        </div>
      </div>
    </footer>
  );
}
