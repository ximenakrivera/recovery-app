import { useState, useEffect } from 'react';
import { getEjercicios } from '../services/apiService';

export default function EjerciciosView() {
  const [ejercicios, setEjercicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroIntensidad, setFiltroIntensidad] = useState('');
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState(null);

  useEffect(() => {
    cargarEjercicios();
  }, [filtroTipo, filtroIntensidad]);

  const cargarEjercicios = async () => {
    setCargando(true);
    try {
      const params = {};
      if (filtroTipo)       params.tipo      = filtroTipo;
      if (filtroIntensidad) params.intensidad = filtroIntensidad;
      const res = await getEjercicios(params);
      setEjercicios(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const colorIntensidad = (intensidad) => {
    if (intensidad === 'ALTA')     return { bg: '#450a0a', color: '#f87171' };
    if (intensidad === 'MODERADA') return { bg: '#451a03', color: '#fbbf24' };
    return                                { bg: '#052e16', color: '#10b981' };
  };

  const iconoTipo = (tipo) => {
    if (tipo === 'ESTIRAMIENTO')     return '🧘';
    if (tipo === 'FORTALECIMIENTO')  return '💪';
    if (tipo === 'MOVILIDAD')        return '🔄';
    if (tipo === 'CARDIO')           return '🏃';
    return '🏋️';
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.titulo}>Catálogo de Ejercicios</h2>

      {/* Filtros */}
      <div style={styles.seccionFiltros}>
        <div style={styles.filtroGrupo}>
          <p style={styles.filtroLabel}>Tipo:</p>
          <div style={styles.chips}>
            {['', 'ESTIRAMIENTO', 'FORTALECIMIENTO', 'MOVILIDAD', 'CARDIO'].map(t => (
              <button
                key={t}
                style={filtroTipo === t ? styles.chipActivo : styles.chip}
                onClick={() => setFiltroTipo(t)}
              >
                {t === '' ? 'Todos' : t.charAt(0) + t.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.filtroGrupo}>
          <p style={styles.filtroLabel}>Intensidad:</p>
          <div style={styles.chips}>
            {['', 'BAJA', 'MODERADA', 'ALTA'].map(i => (
              <button
                key={i}
                style={filtroIntensidad === i ? styles.chipActivo : styles.chip}
                onClick={() => setFiltroIntensidad(i)}
              >
                {i === '' ? 'Todas' : i.charAt(0) + i.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista de ejercicios */}
      {cargando ? (
        <p style={styles.cargando}>Cargando ejercicios...</p>
      ) : (
        <div style={styles.lista}>
          {ejercicios.length === 0 ? (
            <p style={styles.sinDatos}>No hay ejercicios con estos filtros</p>
          ) : (
            ejercicios.map(e => {
              const c = colorIntensidad(e.intensidad);
              return (
                <div
                  key={e.idEjercicio}
                  style={styles.card}
                  onClick={() => setEjercicioSeleccionado(e)}
                >
                  <div style={styles.cardHeader}>
                    <span style={styles.cardIcono}>{iconoTipo(e.tipo)}</span>
                    <div style={styles.cardInfo}>
                      <p style={styles.cardNombre}>{e.nombre}</p>
                      <p style={styles.cardTipo}>{e.tipo.charAt(0) + e.tipo.slice(1).toLowerCase()}</p>
                    </div>
                    <div style={styles.cardBadges}>
                      <span style={{ ...styles.badge, backgroundColor: c.bg, color: c.color }}>
                        {e.intensidad}
                      </span>
                      <span style={styles.badgeDuracion}>{e.duracionMin} min</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal detalle */}
      {ejercicioSeleccionado && (
        <div style={styles.modalOverlay} onClick={() => setEjercicioSeleccionado(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <span style={styles.modalIcono}>{iconoTipo(ejercicioSeleccionado.tipo)}</span>
              <h3 style={styles.modalTitulo}>{ejercicioSeleccionado.nombre}</h3>
              <button style={styles.modalCerrar} onClick={() => setEjercicioSeleccionado(null)}>✕</button>
            </div>

            <div style={styles.modalBadges}>
              {(() => {
                const c = colorIntensidad(ejercicioSeleccionado.intensidad);
                return (
                  <span style={{ ...styles.badge, backgroundColor: c.bg, color: c.color }}>
                    {ejercicioSeleccionado.intensidad}
                  </span>
                );
              })()}
              <span style={styles.badgeDuracion}>{ejercicioSeleccionado.duracionMin} min</span>
              <span style={styles.badgeTipo}>{ejercicioSeleccionado.tipo}</span>
            </div>

            <p style={styles.modalDesc}>{ejercicioSeleccionado.descripcion}</p>

            <div style={styles.modalDetalle}>
              <div style={styles.modalItem}>
                <span style={styles.modalItemLabel}>Repeticiones / Series</span>
                <span style={styles.modalItemValor}>{ejercicioSeleccionado.repeticiones}</span>
              </div>
              <div style={styles.modalItem}>
                <span style={styles.modalItemLabel}>Duración estimada</span>
                <span style={styles.modalItemValor}>{ejercicioSeleccionado.duracionMin} minutos</span>
              </div>
              <div style={styles.modalItem}>
                <span style={styles.modalItemLabel}>Indicado para</span>
                <span style={styles.modalItemValor}>
                  {ejercicioSeleccionado.lesionTipo === 'general' ? 'Todo tipo de lesiones' : ejercicioSeleccionado.lesionTipo}
                </span>
              </div>
            </div>

            <button style={styles.botonCerrar} onClick={() => setEjercicioSeleccionado(null)}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container:       { padding: '20px', maxWidth: '600px', margin: '0 auto' },
  titulo:          { color: '#f1f5f9', fontSize: '22px', margin: '0 0 16px 0' },
  seccionFiltros:  { backgroundColor: '#1e293b', borderRadius: '12px', padding: '16px', marginBottom: '16px' },
  filtroGrupo:     { marginBottom: '12px' },
  filtroLabel:     { color: '#94a3b8', fontSize: '12px', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.5px' },
  chips:           { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  chip:            { backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', borderRadius: '20px', padding: '5px 12px', fontSize: '12px', cursor: 'pointer' },
  chipActivo:      { backgroundColor: '#10b981', color: '#fff', border: '1px solid #10b981', borderRadius: '20px', padding: '5px 12px', fontSize: '12px', cursor: 'pointer' },
  cargando:        { color: '#94a3b8', textAlign: 'center', padding: '40px 0' },
  sinDatos:        { color: '#94a3b8', textAlign: 'center', padding: '40px 0' },
  lista:           { display: 'flex', flexDirection: 'column', gap: '10px' },
  card:            { backgroundColor: '#1e293b', borderRadius: '12px', padding: '16px', cursor: 'pointer', border: '1px solid transparent', transition: 'border-color 0.2s' },
  cardHeader:      { display: 'flex', alignItems: 'center', gap: '12px' },
  cardIcono:       { fontSize: '28px' },
  cardInfo:        { flex: 1 },
  cardNombre:      { color: '#f1f5f9', fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' },
  cardTipo:        { color: '#94a3b8', fontSize: '12px', margin: 0 },
  cardBadges:      { display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' },
  badge:           { padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' },
  badgeDuracion:   { backgroundColor: '#0f172a', color: '#94a3b8', padding: '3px 8px', borderRadius: '6px', fontSize: '11px' },
  badgeTipo:       { backgroundColor: '#1e3a5f', color: '#60a5fa', padding: '3px 8px', borderRadius: '6px', fontSize: '11px' },
  modalOverlay:    { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 200 },
  modal:           { backgroundColor: '#1e293b', borderRadius: '20px 20px 0 0', padding: '24px', width: '100%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' },
  modalHeader:     { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  modalIcono:      { fontSize: '32px' },
  modalTitulo:     { color: '#f1f5f9', fontSize: '18px', fontWeight: 'bold', flex: 1, margin: 0 },
  modalCerrar:     { backgroundColor: '#0f172a', color: '#94a3b8', border: 'none', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontSize: '14px' },
  modalBadges:     { display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' },
  modalDesc:       { color: '#f1f5f9', fontSize: '14px', lineHeight: '1.6', marginBottom: '20px', backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px' },
  modalDetalle:    { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' },
  modalItem:       { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #334155' },
  modalItemLabel:  { color: '#94a3b8', fontSize: '13px' },
  modalItemValor:  { color: '#f1f5f9', fontSize: '13px', fontWeight: '500' },
  botonCerrar:     { backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', width: '100%' },
};