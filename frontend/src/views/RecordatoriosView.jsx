import { useState, useEffect } from 'react';
import { getRecordatorios, crearRecordatorio, eliminarRecordatorio } from '../services/apiService';

export default function RecordatoriosView() {
  const [recordatorios, setRecordatorios] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const [form, setForm] = useState({
    tipo:      'CITA',
    fechaHora: '',
    mensaje:   ''
  });

  useEffect(() => {
    cargarRecordatorios();
  }, []);

  const cargarRecordatorios = async () => {
    try {
      const res = await getRecordatorios();
      setRecordatorios(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      await crearRecordatorio(form);
      setMensaje('✓ Recordatorio creado correctamente');
      setMostrarForm(false);
      setForm({ tipo: 'CITA', fechaHora: '', mensaje: '' });
      cargarRecordatorios();
      setTimeout(() => setMensaje(''), 3000);
    } catch (err) {
      setMensaje('Error al crear recordatorio');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    try {
      await eliminarRecordatorio(id);
      setRecordatorios(prev => prev.filter(r => r.idRecordatorio !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const colorTipo = (tipo) => {
    if (tipo === 'CITA')      return { bg: '#1e3a5f', color: '#60a5fa' };
    if (tipo === 'EJERCICIO') return { bg: '#052e16', color: '#10b981' };
    return                           { bg: '#451a03', color: '#fbbf24' };
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <h2 style={styles.titulo}>Recordatorios</h2>
        <button style={styles.botonAdd} onClick={() => setMostrarForm(!mostrarForm)}>
          {mostrarForm ? 'Cancelar' : '+ Nuevo'}
        </button>
      </div>

      {mensaje && <div style={styles.mensajeExito}>{mensaje}</div>}

      {/* Formulario nuevo recordatorio */}
      {mostrarForm && (
        <div style={styles.card}>
          <h3 style={styles.cardTitulo}>Nuevo Recordatorio</h3>

          <p style={styles.label}>Tipo:</p>
          <div style={styles.chips}>
            {['CITA', 'EJERCICIO', 'DESCANSO'].map(t => (
              <button
                key={t}
                style={form.tipo === t ? styles.chipActivo : styles.chip}
                onClick={() => setForm({ ...form, tipo: t })}
              >
                {t}
              </button>
            ))}
          </div>

          <p style={styles.label}>Fecha y hora:</p>
          <input
            style={styles.input}
            type="datetime-local"
            value={form.fechaHora}
            onChange={e => setForm({ ...form, fechaHora: e.target.value })}
          />

          <p style={styles.label}>Mensaje:</p>
          <input
            style={styles.input}
            type="text"
            placeholder="Ej. Cita con Dr. García"
            value={form.mensaje}
            onChange={e => setForm({ ...form, mensaje: e.target.value })}
          />

          <button style={styles.boton} onClick={handleGuardar} disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar recordatorio'}
          </button>
        </div>
      )}

      {/* Lista de recordatorios */}
      <div style={styles.card}>
        <h3 style={styles.cardTitulo}>Mis Recordatorios</h3>
        {cargando ? (
          <p style={styles.sinDatos}>Cargando...</p>
        ) : recordatorios.length === 0 ? (
          <p style={styles.sinDatos}>No tienes recordatorios programados</p>
        ) : (
          recordatorios.map(r => {
            const c = colorTipo(r.tipo);
            return (
              <div key={r.idRecordatorio} style={styles.item}>
                <div style={{ ...styles.tipoBadge, backgroundColor: c.bg, color: c.color }}>
                  {r.tipo}
                </div>
                <div style={styles.itemInfo}>
                  <p style={styles.itemMensaje}>{r.mensaje || 'Sin descripción'}</p>
                  <p style={styles.itemFecha}>
                    {new Date(r.fechaHora).toLocaleDateString('es-MX', {
                      weekday: 'short', month: 'short', day: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
                <button style={styles.botonEliminar} onClick={() => handleEliminar(r.idRecordatorio)}>
                  ✕
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const styles = {
  container:      { padding: '20px', maxWidth: '600px', margin: '0 auto' },
  headerRow:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  titulo:         { color: '#f1f5f9', fontSize: '22px', margin: 0 },
  botonAdd:       { backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontWeight: 'bold' },
  mensajeExito:   { backgroundColor: '#065f46', color: '#6ee7b7', padding: '12px', borderRadius: '8px', marginBottom: '16px', textAlign: 'center' },
  card:           { backgroundColor: '#1e293b', borderRadius: '12px', padding: '20px', marginBottom: '16px' },
  cardTitulo:     { color: '#10b981', fontSize: '16px', margin: '0 0 16px 0' },
  label:          { color: '#94a3b8', fontSize: '13px', margin: '12px 0 6px 0' },
  chips:          { display: 'flex', gap: '8px', marginBottom: '8px' },
  chip:           { backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', borderRadius: '20px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer' },
  chipActivo:     { backgroundColor: '#10b981', color: '#fff', border: '1px solid #10b981', borderRadius: '20px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer' },
  input:          { width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '14px', boxSizing: 'border-box' },
  boton:          { backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 20px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', width: '100%', marginTop: '12px' },
  sinDatos:       { color: '#94a3b8', textAlign: 'center', padding: '20px 0' },
  item:           { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '1px solid #334155' },
  tipoBadge:      { padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', whiteSpace: 'nowrap' },
  itemInfo:       { flex: 1 },
  itemMensaje:    { color: '#f1f5f9', fontSize: '14px', margin: '0 0 4px 0' },
  itemFecha:      { color: '#94a3b8', fontSize: '12px', margin: 0 },
  botonEliminar:  { backgroundColor: '#450a0a', color: '#f87171', border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '12px' },
};