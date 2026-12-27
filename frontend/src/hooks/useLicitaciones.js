import { useEffect, useState } from 'react';
import { calcularDiasRestantes } from '../utils/formatters';

/**
 * Carga y normaliza el archivo estático `./licitaciones.json` directamente en el cliente.
 */
export function useLicitaciones() {
  const [licitaciones, setLicitaciones] = useState([]);
  const [meta, setMeta] = useState({ generadoEn: null, fuente: null });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function cargar() {
      try {
        setCargando(true);
        setError(null);

        const respuesta = await fetch('./licitaciones.json', {
          signal: controller.signal,
          cache: 'no-cache',
        });

        if (!respuesta.ok) {
          throw new Error(`No se pudo cargar licitaciones.json (HTTP ${respuesta.status})`);
        }

        const datos = await respuesta.json();
        const listaBruta = Array.isArray(datos)
          ? datos
          : Array.isArray(datos?.licitaciones)
            ? datos.licitaciones
            : [];

        // Filtrado defensivo adicional en cliente: solo licitaciones abiertas y vigentes
        const vigentes = listaBruta.filter((item) => {
          const dias = calcularDiasRestantes(item.fecha_limite);
          return dias === null || dias >= 0;
        });

        setLicitaciones(vigentes);
        setMeta({
          generadoEn: datos?.generado_en || null,
          fuente: datos?.fuente || null,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            'No hemos podido cargar el archivo de licitaciones. Comprueba que existe frontend/public/licitaciones.json.'
          );
        }
      } finally {
        setCargando(false);
      }
    }

    cargar();
    return () => controller.abort();
  }, []);

  return { licitaciones, meta, cargando, error };
}
