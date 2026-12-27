/**
 * Configuración centralizada de contacto de LiciClara.
 *
 * Para activar o cambiar el número de WhatsApp en cualquier momento:
 * escribe el número con prefijo internacional y sin espacios ni "+" (ej. '34600111222').
 * Mientras esté vacío (''), los botones de WhatsApp se ocultan automáticamente.
 */

export const CONTACTO = {
  email: 'barrasaproyectos@gmail.com',
  whatsapp: '',
};

export function tieneWhatsappActivo() {
  return Boolean(CONTACTO.whatsapp && CONTACTO.whatsapp.replace(/\D/g, '').length >= 9);
}

/**
 * Genera enlace mailto: con asunto y cuerpo pre-rellenados para una licitación concreta
 * (o consulta general si no se pasa licitación).
 */
export function construirEnlaceEmail(licitacion = null) {
  if (!licitacion) {
    const asunto = 'Consulta sobre licitaciones públicas — LiciClara';
    const cuerpo = [
      'Hola,',
      '',
      'Os escribo desde LiciClara porque me gustaría recibir ayuda para revisar un pliego o preparar una oferta pública.',
      '',
      'Sector / actividad de mi empresa:',
      'Provincia:',
      '',
      '¡Gracias!',
    ].join('\n');
    return `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  }

  const asunto = `Ayuda con licitación ${licitacion.id} — LiciClara`;
  const cuerpo = [
    'Hola,',
    '',
    'Me interesa esta licitación que he visto en LiciClara y me gustaría saber si me podéis ayudar a revisar los pliegos o preparar la oferta:',
    '',
    `- Expediente: ${licitacion.id}`,
    `- Título: ${licitacion.titulo}`,
    `- Organismo: ${licitacion.organismo}`,
    `- Provincia: ${licitacion.provincia}`,
    `- Presupuesto: ${licitacion.importe_formateado || 'Sin especificar'}`,
    `- Fecha límite: ${licitacion.fecha_limite || 'Por confirmar'}`,
    `- Enlace oficial: ${licitacion.url_oficial}`,
    '',
    'Mi nombre / teléfono (opcional): ',
  ].join('\n');

  return `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

/**
 * Genera enlace directo a WhatsApp (wa.me) con mensaje pre-rellenado.
 */
export function construirEnlaceWhatsapp(licitacion = null) {
  const numero = CONTACTO.whatsapp.replace(/\D/g, '');
  if (!numero) return '';

  const mensaje = licitacion
    ? `Hola, he visto en LiciClara la licitación "${licitacion.titulo}" (Expediente: ${licitacion.id}, ${licitacion.provincia}, presupuesto: ${licitacion.importe_formateado || 'sin especificar'}) y me gustaría consultar si me podéis ayudar con los pliegos o la oferta.`
    : 'Hola, os escribo desde LiciClara porque me gustaría consultar cómo me podéis ayudar con una licitación pública.';

  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}
