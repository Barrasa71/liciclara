import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'liciclara:favoritos:v1';

function leerFavoritosIniciales() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Gestiona las licitaciones guardadas en localStorage sin requerir registro de usuario.
 */
export function useFavoritos() {
  const [favoritosIds, setFavoritosIds] = useState(leerFavoritosIniciales);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritosIds));
    } catch {
      // Silencioso si el navegador restringe el almacenamiento local
    }
  }, [favoritosIds]);

  // Sincronización entre pestañas del mismo navegador
  useEffect(() => {
    function onStorage(event) {
      if (event.key === STORAGE_KEY) {
        setFavoritosIds(leerFavoritosIniciales());
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleFavorito = useCallback((id) => {
    setFavoritosIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const esFavorito = useCallback((id) => favoritosIds.includes(id), [favoritosIds]);

  const limpiarFavoritos = useCallback(() => {
    setFavoritosIds([]);
  }, []);

  return {
    favoritosIds,
    totalFavoritos: favoritosIds.length,
    toggleFavorito,
    esFavorito,
    limpiarFavoritos,
  };
}
