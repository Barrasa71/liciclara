import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Download, Trash2 } from 'lucide-react';
import { EmptyState } from './components/EmptyState';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HelpServiceSection } from './components/HelpServiceSection';
import { HeroIntro } from './components/HeroIntro';
import { InfoSection } from './components/InfoSection';
import { KpiBar } from './components/KpiBar';
import { LicitacionCard } from './components/LicitacionCard';
import { LicitacionDetailModal } from './components/LicitacionDetailModal';
import { ORDEN_CATEGORIAS } from './constants/categorias';
import { useFavoritos } from './hooks/useFavoritos';
import { useLicitaciones } from './hooks/useLicitaciones';
import { exportarLicitacionesCsv } from './utils/exportCsv';
import { calcularDiasRestantes, normalizarTextoBusqueda } from './utils/formatters';

const TAMANO_PAGINA = 24;
const INTRO_STORAGE_KEY = 'liciclara:ocultarIntro:v1';

function leerMostrarIntroInicial() {
  try {
    return window.localStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const { licitaciones, meta, cargando, error } = useLicitaciones();
  const { favoritosIds, toggleFavorito, esFavorito, limpiarFavoritos } = useFavoritos();

  // Estado de filtros y vista
  const [busqueda, setBusqueda] = useState('');
  const [provincia, setProvincia] = useState('all');
  const [categoria, setCategoria] = useState('all');
  const [importeMax, setImporteMax] = useState('all');
  const [orden, setOrden] = useState('urgentes');
  const [soloGuardadas, setSoloGuardadas] = useState(false);
  const [soloEstaSemana, setSoloEstaSemana] = useState(false);
  const [visibles, setVisibles] = useState(TAMANO_PAGINA);
  const [detalleActivo, setDetalleActivo] = useState(null);
  const [mostrarIntro, setMostrarIntro] = useState(leerMostrarIntroInicial);
  const exploradorRef = useRef(null);

  function cambiarMostrarIntro(valor) {
    setMostrarIntro(valor);
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, valor ? '0' : '1');
    } catch {
      // Silencioso si localStorage no está disponible
    }
  }

  function aplicarAtajo(atajo) {
    setSoloGuardadas(false);
    setBusqueda('');
    setProvincia('all');
    setCategoria(atajo.categoria ?? 'all');
    setImporteMax(atajo.importeMax ?? 'all');
    setSoloEstaSemana(Boolean(atajo.soloEstaSemana));
    setOrden('urgentes');
    setVisibles(TAMANO_PAGINA);
    exploradorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Listas dinámicas para los selectores
  const provinciasDisponibles = useMemo(() => {
    const conjunto = new Set();
    licitaciones.forEach((item) => {
      if (item.provincia) conjunto.add(item.provincia);
    });
    return Array.from(conjunto).sort((a, b) => a.localeCompare(b, 'es'));
  }, [licitaciones]);

  const categoriasDisponibles = useMemo(() => {
    const presentes = new Set(licitaciones.map((item) => item.categoria).filter(Boolean));
    const ordenadas = ORDEN_CATEGORIAS.filter((cat) => presentes.has(cat));
    presentes.forEach((cat) => {
      if (!ordenadas.includes(cat)) ordenadas.push(cat);
    });
    return ordenadas;
  }, [licitaciones]);

  // Contador de guardadas que siguen abiertas en el dataset actual
  const totalGuardadasVigentes = useMemo(() => {
    const setIds = new Set(favoritosIds);
    return licitaciones.filter((item) => setIds.has(item.id)).length;
  }, [licitaciones, favoritosIds]);

  // Filtrado y ordenación en cliente
  const licitacionesFiltradas = useMemo(() => {
    const consulta = normalizarTextoBusqueda(busqueda.trim());
    const maxNum = importeMax !== 'all' ? Number(importeMax) : null;
    const setFavoritos = new Set(favoritosIds);

    const resultado = licitaciones.filter((item) => {
      if (soloGuardadas && !setFavoritos.has(item.id)) {
        return false;
      }

      if (provincia !== 'all' && item.provincia !== provincia) {
        return false;
      }

      if (categoria !== 'all' && item.categoria !== categoria) {
        return false;
      }

      if (maxNum !== null) {
        if (item.importe === null || item.importe === undefined || Number(item.importe) > maxNum) {
          return false;
        }
      }

      if (soloEstaSemana) {
        const dias = calcularDiasRestantes(item.fecha_limite);
        if (dias === null || dias < 0 || dias > 7) {
          return false;
        }
      }

      if (consulta) {
        const textoIndexado = normalizarTextoBusqueda(
          [
            item.titulo,
            item.organismo,
            item.municipio,
            item.provincia,
            item.resumen,
            item.id,
            item.categoria,
          ]
            .filter(Boolean)
            .join(' ')
        );
        // Soporta búsqueda multi-palabra (todas las palabras deben coincidir)
        const terminos = consulta.split(/\s+/).filter(Boolean);
        if (!terminos.every((termino) => textoIndexado.includes(termino))) {
          return false;
        }
      }

      return true;
    });

    // Ordenación
    return [...resultado].sort((a, b) => {
      if (orden === 'urgentes') {
        const diasA = calcularDiasRestantes(a.fecha_limite);
        const diasB = calcularDiasRestantes(b.fecha_limite);
        const valA = diasA === null ? Number.MAX_SAFE_INTEGER : diasA;
        const valB = diasB === null ? Number.MAX_SAFE_INTEGER : diasB;
        if (valA !== valB) return valA - valB;
        return (b.importe || 0) - (a.importe || 0);
      }

      if (orden === 'recientes') {
        const pubA = a.fecha_publicacion || '';
        const pubB = b.fecha_publicacion || '';
        if (pubA !== pubB) return pubB.localeCompare(pubA);
        return (a.fecha_limite || '9999').localeCompare(b.fecha_limite || '9999');
      }

      if (orden === 'mayor_importe') {
        const impA = a.importe ?? -1;
        const impB = b.importe ?? -1;
        return impB - impA;
      }

      if (orden === 'menor_importe') {
        const impA = a.importe ?? Number.MAX_SAFE_INTEGER;
        const impB = b.importe ?? Number.MAX_SAFE_INTEGER;
        return impA - impB;
      }

      return 0;
    });
  }, [
    licitaciones,
    busqueda,
    provincia,
    categoria,
    importeMax,
    orden,
    soloGuardadas,
    soloEstaSemana,
    favoritosIds,
  ]);

  // KPIs calculados sobre los resultados actuales
  const kpis = useMemo(() => {
    let suma = 0;
    let estaSemana = 0;

    licitacionesFiltradas.forEach((item) => {
      if (item.importe !== null && item.importe !== undefined) {
        suma += Number(item.importe);
      }
      const dias = calcularDiasRestantes(item.fecha_limite);
      if (dias !== null && dias >= 0 && dias <= 7) {
        estaSemana += 1;
      }
    });

    return {
      total: licitacionesFiltradas.length,
      sumaPresupuesto: suma,
      cierranEstaSemana: estaSemana,
    };
  }, [licitacionesFiltradas]);

  const hayFiltrosActivos =
    Boolean(busqueda.trim()) ||
    provincia !== 'all' ||
    categoria !== 'all' ||
    importeMax !== 'all' ||
    soloEstaSemana;

  function limpiarFiltros() {
    setBusqueda('');
    setProvincia('all');
    setCategoria('all');
    setImporteMax('all');
    setSoloEstaSemana(false);
    setVisibles(TAMANO_PAGINA);
  }

  function handleExportarCsv() {
    const sufijo = soloGuardadas ? 'guardadas' : 'filtradas';
    exportarLicitacionesCsv(licitacionesFiltradas, sufijo);
  }

  const licitacionesVisibles = licitacionesFiltradas.slice(0, visibles);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        meta={meta}
        soloGuardadas={soloGuardadas}
        onCambiarVista={(valor) => {
          setSoloGuardadas(valor);
          setVisibles(TAMANO_PAGINA);
        }}
        totalGuardadas={totalGuardadasVigentes}
        totalFiltradas={licitacionesFiltradas.length}
        onExportarCsv={handleExportarCsv}
        mostrarIntro={mostrarIntro}
        onToggleIntro={() => cambiarMostrarIntro(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {/* Presentación clara para visitantes nuevos */}
        {mostrarIntro && !soloGuardadas && (
          <HeroIntro
            onAplicarAtajo={aplicarAtajo}
            onOcultar={() => cambiarMostrarIntro(false)}
          />
        )}

        {/* Cabecera contextual breve */}
        <div
          ref={exploradorRef}
          className="flex scroll-mt-20 flex-wrap items-end justify-between gap-3"
        >
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {soloGuardadas
                ? 'Mis licitaciones guardadas'
                : 'Licitaciones públicas abiertas'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {soloGuardadas
                ? 'Contratos marcados para seguimiento en este navegador.'
                : 'Filtra al instante por provincia, sector en lenguaje claro e importe máximo.'}
            </p>
          </div>

          {soloGuardadas && totalGuardadasVigentes > 0 && (
            <button
              type="button"
              onClick={limpiarFavoritos}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Vaciar guardadas
            </button>
          )}
        </div>

        {/* KPIs discretos */}
        <KpiBar
          totalEncontradas={kpis.total}
          sumaPresupuesto={kpis.sumaPresupuesto}
          cierranEstaSemana={kpis.cierranEstaSemana}
          soloEstaSemana={soloEstaSemana}
          onToggleEstaSemana={() => {
            setSoloEstaSemana((prev) => !prev);
            setVisibles(TAMANO_PAGINA);
          }}
        />

        {/* Barra de filtros */}
        <FilterBar
          busqueda={busqueda}
          onBusquedaChange={(val) => {
            setBusqueda(val);
            setVisibles(TAMANO_PAGINA);
          }}
          provincia={provincia}
          onProvinciaChange={(val) => {
            setProvincia(val);
            setVisibles(TAMANO_PAGINA);
          }}
          provinciasDisponibles={provinciasDisponibles}
          categoria={categoria}
          onCategoriaChange={(val) => {
            setCategoria(val);
            setVisibles(TAMANO_PAGINA);
          }}
          categoriasDisponibles={categoriasDisponibles}
          importeMax={importeMax}
          onImporteMaxChange={(val) => {
            setImporteMax(val);
            setVisibles(TAMANO_PAGINA);
          }}
          orden={orden}
          onOrdenChange={setOrden}
          soloEstaSemana={soloEstaSemana}
          onToggleEstaSemana={() => {
            setSoloEstaSemana((prev) => !prev);
            setVisibles(TAMANO_PAGINA);
          }}
          hayFiltrosActivos={hayFiltrosActivos}
          onLimpiarFiltros={limpiarFiltros}
        />

        {/* Barra de resultados + botón CSV visible también en móvil */}
        {!cargando && !error && licitacionesFiltradas.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-xs text-slate-500">
            <p>
              Mostrando{' '}
              <span className="font-semibold text-slate-800">
                {licitacionesVisibles.length}
              </span>{' '}
              de{' '}
              <span className="font-semibold text-slate-800">
                {licitacionesFiltradas.length}
              </span>{' '}
              {licitacionesFiltradas.length === 1
                ? 'licitación abierta'
                : 'licitaciones abiertas'}
            </p>
            <button
              type="button"
              onClick={handleExportarCsv}
              className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:text-blue-800 sm:hidden"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV ({licitacionesFiltradas.length})
            </button>
          </div>
        )}

        {/* Estados: Error / Cargando / Vacío / Rejilla de tarjetas */}
        {error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Error al cargar las licitaciones</p>
              <p className="mt-1 text-rose-700">{error}</p>
            </div>
          </div>
        ) : cargando ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-60 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
              >
                <div className="flex gap-2">
                  <div className="h-6 w-32 rounded-full bg-slate-100" />
                  <div className="h-6 w-24 rounded-full bg-slate-100" />
                </div>
                <div className="mt-4 h-5 w-4/5 rounded bg-slate-100" />
                <div className="mt-2 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
                <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="h-7 w-24 rounded bg-slate-100" />
                  <div className="h-9 w-36 rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : licitacionesFiltradas.length === 0 ? (
          <EmptyState
            soloGuardadas={soloGuardadas}
            hayFiltrosActivos={hayFiltrosActivos}
            onLimpiarFiltros={limpiarFiltros}
            onVerTodas={() => {
              setSoloGuardadas(false);
              limpiarFiltros();
            }}
          />
        ) : (
          <>
            <section
              aria-label="Listado de licitaciones"
              className="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              {licitacionesVisibles.map((licitacion) => (
                <LicitacionCard
                  key={`${licitacion.id}-${licitacion.organismo}`}
                  licitacion={licitacion}
                  esFavorito={esFavorito(licitacion.id)}
                  onToggleFavorito={toggleFavorito}
                  onVerDetalle={setDetalleActivo}
                />
              ))}
            </section>

            {visibles < licitacionesFiltradas.length && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibles((prev) => prev + TAMANO_PAGINA)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Mostrar más licitaciones ({licitacionesFiltradas.length - visibles} restantes)
                </button>
              </div>
            )}
          </>
        )}

        {/* Servicio de ayuda con pliegos y ofertas */}
        <HelpServiceSection />

        {/* Guía breve para visitantes nuevos */}
        <InfoSection />
      </main>

      <Footer />

      <LicitacionDetailModal
        licitacion={detalleActivo}
        esFavorito={detalleActivo ? esFavorito(detalleActivo.id) : false}
        onToggleFavorito={toggleFavorito}
        onClose={() => setDetalleActivo(null)}
      />
    </div>
  );
}
