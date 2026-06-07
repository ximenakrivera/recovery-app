import { useState, useEffect } from 'react';
import { getProgreso } from '../services/apiService';
import ReporteModal from '../components/ReporteModal';

export default function ProgresoView() {
  const [datos, setDatos] = useState(null);
  const [dias, setDias] = useState(7);
  const [cargando, setCargando] = useState(true);
  const [mostrarReporte, setMostrarReporte] = useState(false);

  useEffect(() => {
    cargarProgreso();
  }, [dias]);

  const cargarProgreso = async () => {
    setCargando(true);
    try {
      const res = await getProgreso(dias);
      setDatos(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const maxDolor = datos?.sesiones?.length > 0
    ? Math.max(...datos.sesiones.map(s => s.nivelDolor))
    : 10;

  return (
    <div style={styles.container}>
      <div style={styles.tituloRow}>
  <h2 style={styles.titulo}>Mi Progreso</h2>
  <button style={styles.btnPDF} onClick={() => setMostrarReporte(true)}>
    📄 Exportar PDF
  </button>
</div>

{mostrarReporte && (
  <ReporteModal onCerrar={() => setMostrarReporte(false)} />
)}

      {/* Filtro de período */}
      <div style={styles.filtros}>
        {[7, 14, 30].map(d => (
          <button
            key={d}
            style={dias === d ? styles.filtroActivo : styles.filtro}
            onClick={() => setDias(d)}
          >
            {d} días
          </button>
        ))}
      </div>

      {cargando ? (
        <p style={styles.cargando}>Cargando...</p>
      ) : (
        <>
          {/* Resumen */}
          <div style={styles.resumen}>
            <div style={styles.stat}>
              <span style={styles.statNum}>{datos?.promedioDolor || '—'}</span>
              <span style={styles.statLabel}>Dolor promedio</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statNum}>{datos?.totalSesiones || 0}</span>
              <span style={styles.statLabel}>Sesiones</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statNum}>{dias}</span>
              <span style={styles.statLabel}>Días período</span>
            </div>
          </div>

          {/* Gráfica de barras */}
          <div style={styles.card}>
            <h3 style={styles.cardTitulo}>Evolución del dolor</h3>
            {datos?.sesiones?.length > 0 ? (
              <div style={styles.grafica}>
                {datos.sesiones.map((s, i) => (
                  <div key={i} style={styles.barraContainer}>
                    <div style={styles.barraWrap}>
                      <div
                        style={{
                          ...styles.barra,
                          height: `${(s.nivelDolor / maxDolor) * 100}%`,
                          backgroundColor: s.nivelDolor >= 7 ? '#f87171' : s.nivelDolor >= 4 ? '#fbbf24' : '#10b981'
                        }}
                      />
                    </div>
                    <span style={styles.barraNum}>{s.nivelDolor}</span>
                    <span style={styles.barraFecha}>
                      {new Date(s.dia).toLocaleDateString('es-MX', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.sinDatos}>No hay sesiones registradas en este período</p>
            )}
          </div>

          {/* Historial */}
          <div style={styles.card}>
            <h3 style={styles.cardTitulo}>Historial de sesiones</h3>
            {datos?.sesiones?.length > 0 ? (
              datos.sesiones.map((s, i) => (
                <div key={i} style={styles.sesionItem}>
                  <div style={styles.sesionFecha}>
                    {new Date(s.dia).toLocaleDateString('es-MX', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </div>
                  <div style={{
                    ...styles.sesionDolor,
                    backgroundColor: s.nivelDolor >= 7 ? '#450a0a' : s.nivelDolor >= 4 ? '#451a03' : '#052e16',
                    color: s.nivelDolor >= 7 ? '#f87171' : s.nivelDolor >= 4 ? '#fbbf24' : '#10b981'
                  }}>
                    Dolor: {s.nivelDolor}/10
                  </div>
                  <div style={styles.sesionTratamiento}>{s.tratamientoHoy}</div>
                </div>
              ))
            ) : (
              <p style={styles.sinDatos}>Sin sesiones en este período</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container:        { padding: '20px', maxWidth: '600px', margin: '0 auto' },
  tituloRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  titulo:    { color: '#f1f5f9', fontSize: '22px', margin: 0 },
  btnPDF:    { backgroundColor: '#1e293b', color: '#10b981', border: '1px solid #10b981', borderRadius: '8px', padding: '8px 14px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' },  
  filtros:          { display: 'flex', gap: '8px', marginBottom: '20px' },
  filtro:           { backgroundColor: '#1e293b', color: '#94a3b8', border: '1px solid #334155', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontSize: '13px' },
  filtroActivo:     { backgroundColor: '#10b981', color: '#fff', border: '1px solid #10b981', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' },
  cargando:         { color: '#94a3b8', textAlign: 'center' },
  resumen:          { display: 'flex', gap: '12px', marginBottom: '16px' },
  stat:             { flex: 1, backgroundColor: '#1e293b', borderRadius: '12px', padding: '16px', textAlign: 'center' },
  statNum:          { display: 'block', color: '#10b981', fontSize: '28px', fontWeight: 'bold' },
  statLabel:        { display: 'block', color: '#94a3b8', fontSize: '12px', marginTop: '4px' },
  card:             { backgroundColor: '#1e293b', borderRadius: '12px', padding: '20px', marginBottom: '16px' },
  cardTitulo:       { color: '#10b981', fontSize: '16px', margin: '0 0 16px 0' },
  grafica:          { display: 'flex', alignItems: 'flex-end', gap: '8px', height: '120px', paddingBottom: '24px' },
  barraContainer:   { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' },
  barraWrap:        { flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' },
  barra:            { width: '100%', borderRadius: '4px 4px 0 0', minHeight: '4px', transition: 'height 0.3s' },
  barraNum:         { color: '#f1f5f9', fontSize: '11px', marginTop: '4px' },
  barraFecha:       { color: '#94a3b8', fontSize: '9px', marginTop: '2px', textAlign: 'center' },
  sinDatos:         { color: '#94a3b8', textAlign: 'center', padding: '20px 0' },
  sesionItem:       { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #334155' },
  sesionFecha:      { color: '#f1f5f9', fontSize: '13px', flex: 1 },
  sesionDolor:      { padding: '4px 10px', borderRadius: '6px', fontSize: '12px' },
  sesionTratamiento:{ color: '#94a3b8', fontSize: '12px' },
};