import { getRecordatorios, marcarEnviado } from './apiService';

// Solicitar permiso para notificaciones
export async function solicitarPermiso() {
  if (!('Notification' in window)) {
    console.log('Este navegador no soporta notificaciones');
    return false;
  }

  if (Notification.permission === 'granted') return true;

  if (Notification.permission !== 'denied') {
    const permiso = await Notification.requestPermission();
    return permiso === 'granted';
  }

  return false;
}

// Mostrar una notificación
function mostrarNotificacion(titulo, mensaje) {
  if (Notification.permission !== 'granted') return;

  new Notification(titulo, {
    body:    mensaje,
    icon:    '/favicon.svg',
    badge:   '/favicon.svg',
    vibrate: [200, 100, 200],
  });
}

// Verificar recordatorios pendientes y notificar
export async function verificarRecordatorios() {
  try {
    const permiso = await solicitarPermiso();
    if (!permiso) return;

    const res = await getRecordatorios();
    const ahora = new Date();

    for (const r of res.data) {
      if (r.enviado) continue;

      const fechaRec = new Date(r.fechaHora);
      const diffMin  = (fechaRec - ahora) / (1000 * 60);

      // Notificar si el recordatorio es en los próximos 60 minutos
      if (diffMin <= 60 && diffMin >= -5) {
        const tiempoTexto = diffMin <= 0
          ? 'ahora'
          : `en ${Math.round(diffMin)} minutos`;

        mostrarNotificacion(
          `🩹 Recovery App — ${r.tipo}`,
          `${r.mensaje} (${tiempoTexto})`
        );

        await marcarEnviado(r.idRecordatorio);
      }
    }
  } catch (err) {
    console.error('Error al verificar recordatorios:', err);
  }
}

// Iniciar verificación periódica cada 5 minutos
export function iniciarVerificacionPeriodica() {
  verificarRecordatorios();
  return setInterval(verificarRecordatorios, 5 * 60 * 1000);
}