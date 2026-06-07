import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSesionHoy, registrarSesion, getRecordatorios, getPaciente } from '../services/apiService';

export default function DashboardView() {
  const { usuario } = useAuth();
  const [sesionHoy, setSesionHoy] = useState(null);
  const [recordatorios, setRecordatorios] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [paciente, setPaciente] = useState(null);
  const [racha, setRacha] = useState(0);

  const [form, setForm] = useState({
    nivelDolor:      5,
    sensaciones:     [],
    actividadFisica: '',
    tratamientoHoy:  'NINGUNA',
    notas:           ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [sesionRes, recRes, pacienteRes] = await Promise.all([
        getSesionHoy(),
        getRecordatorios(),
        getPaciente()
      ]);
      setSesionHoy(sesionRes.data);
      setRacha(sesionRes.data.racha || 0);
      setRecordatorios(recRes.data.slice(0, 3));
      setPaciente(pacienteRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const toggleSensacion = (s) => {
    setForm(prev => ({
      ...prev,
      sensaciones: prev.sensaciones.includes(s)
        ? prev.sensaciones.filter(x => x !== s)
        : [...prev.sensaciones, s]
    }));
  };

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      const res = await registrarSesion(form);
      setSesionHoy({
        registrada: true,
        sesion: {
          ...form,
          descripcion: res.data.recomendacion.descripcion,
          intensidad:  res.data.recomendacion.intensidad,
          duracionMin: res.data.recomendacion.duracionMin
        },
        racha: res.data.racha
      });
      setRacha(res.data.racha);
      setMostrarForm(false);
      setMensaje('✓ Sesión registrada correctamente');
      setTimeout(() => setMensaje(''), 3000);
    } catch (err) {
      setMensaje('Error al guardar la sesión');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <p style={{ color: '#94a3b8', textAlign: 'center', marginTop: '40px' }}>Cargando...</p>;

  return (
    <div style={styles.container}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.saludo}>Hola, {usuario?.nombre?.split(' ')[0]} 👋</h2>
          <p style={styles.fecha}>
            {new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {/* Racha */}
        <div style={styles.rachaCard}>
          <span style={styles.rachaIcono}>🔥</span>
          <span style={styles.rachaNum}>{racha}</span>
          <span style={styles.rachaLabel}>días</span>
        </div>
      </div>

      {/* Card diagnóstico */}
      {paciente && (
        <div style={styles.cardDiagnostico}>
          <span style={styles.diagLabel}>Diagnóstico activo</span>
          <span style={styles.diagTexto}>{paciente.diagnostico}</span>
          <span style={styles.diagFecha}>
            Inicio: {new Date(paciente.fechaInicio).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      )}

      {mensaje && <div style={styles.mensajeExito}>{mensaje}</div>}

      {/* Sesión del día */}
      <div style={styles.card}>
        <h3 style={styles.cardTitulo}>Sesión de Hoy</h3>
        {sesionHoy?.registrada ? (
          <div>
            <div style={styles.dolorBadge}>
              Dolor: {sesionHoy.sesion.nivelDolor}/10
            </div>
            <p style={styles.recomTitulo}>Recomendación:</p>
            <p style={styles.recomTexto}>{sesionHoy.sesion.descripcion}</p>
            <div style={styles.badges}>
              <span style={styles.badge}>Intensidad: {sesionHoy.sesion.intensidad}</span>
              <span style={styles.badge}>{sesionHoy.sesion.duracionMin} min</span>
            </div>
            {sesionHoy.sesion.notas && (
              <div style={styles.notasBox}>
                <span style={styles.notasLabel}>📝 Notas:</span>
                <p style={styles.notasTexto}>{sesionHoy.sesion.notas}</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <p style={styles.sinSesion}>No has registrado tu sesión de hoy</p>
            <button style={styles.boton} onClick={() => setMostrarForm(true)}>
              Registrar sesión
            </button>
          </div>
        )}
      </div>

      {/* Formulario sesión */}
      {mostrarForm && (
        <div style={styles.card}>
          <h3 style={styles.cardTitulo}>¿Cómo te sientes hoy?</h3>

          <p style={styles.label}>Nivel de dolor: <strong style={{ color: '#10b981' }}>{form.nivelDolor}/10</strong></p>
          <input
            type="range" min="1" max="10"
            value={form.nivelDolor}
            onChange={e => setForm({ ...form, nivelDolor: parseInt(e.target.value) })}
            style={styles.slider}
          />

          <p style={styles.label}>Sensaciones:</p>
          <div style={styles.chips}>
            {['rigidez', 'inflamación', 'mejora', 'fatiga', 'hormigueo'].map(s => (
              <button
                key={s}
                style={form.sensaciones.includes(s) ? styles.chipActivo : styles.chip}
                onClick={() => toggleSensacion(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <p style={styles.label}>Actividad física realizada:</p>
          <input
            style={styles.input}
            type="text"
            placeholder="Ej. Caminata 20 minutos"
            value={form.actividadFisica}
            onChange={e => setForm({ ...form, actividadFisica: e.target.value })}
          />

          <p style={styles.label}>¿Recibiste terapia hoy?</p>
          <div style={styles.chips}>
            {['NINGUNA', 'PUNCION', 'MEP', 'ELECTRO', 'DESCARGA'].map(t => (
              <button
                key={t}
                style={form.tratamientoHoy === t ? styles.chipActivo : styles.chip}
                onClick={() => setForm({ ...form, tratamientoHoy: t })}
              >
                {t}
              </button>
            ))}
          </div>

          <p style={styles.label}>Notas del día (opcional):</p>
          <textarea
            style={styles.textarea}
            placeholder="Ej. Sentí menos rigidez que ayer, dormí mejor..."
            value={form.notas}
            onChange={e => setForm({ ...form, notas: e.target.value })}
            rows={3}
          />

          <button style={styles.boton} onClick={handleGuardar} disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar sesión'}
          </button>
        </div>
      )}

      {/* Recordatorios */}
      {recordatorios.length > 0 && (
        <div style={styles.card}>
          <h3 style={styles.cardTitulo}>Próximos Recordatorios</h3>
          {recordatorios.map(r => (
            <div key={r.idRecordatorio} style={styles.recordatorio}>
              <span style={styles.recordatorioTipo}>{r.tipo}</span>
              <span style={styles.recordatorioMsg}>{r.mensaje}</span>
              <span style={styles.recordatorioFecha}>
                {new Date(r.fechaHora).toLocaleDateString('es-MX')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container:        { padding: '20px', maxWidth: '600px', margin: '0 auto' },
  header:           { marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  saludo:           { color: '#f1f5f9', fontSize: '22px', margin: '0 0 4px 0' },
  fecha:            { color: '#94a3b8', fontSize: '13px', margin: 0 },
  rachaCard:        { backgroundColor: '#1e293b', borderRadius: '12px', padding: '10px 16px', textAlign: 'center', border: '1px solid #f97316' },
  rachaIcono:       { fontSize: '20px', display: 'block' },
  rachaNum:         { color: '#f97316', fontSize: '24px', fontWeight: 'bold', display: 'block' },
  rachaLabel:       { color: '#94a3b8', fontSize: '11px' },
  card:             { backgroundColor: '#1e293b', borderRadius: '12px', padding: '20px', marginBottom: '16px' },
  cardTitulo:       { color: '#10b981', fontSize: '16px', margin: '0 0 16px 0' },
  cardDiagnostico:  { backgroundColor: '#0f172a', border: '1px solid #10b981', borderRadius: '10px', padding: '14px 16px', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '4px' },
  diagLabel:        { color: '#10b981', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' },
  diagTexto:        { color: '#f1f5f9', fontSize: '15px', fontWeight: '500' },
  diagFecha:        { color: '#94a3b8', fontSize: '12px' },
  dolorBadge:       { backgroundColor: '#0f172a', color: '#f1f5f9', padding: '8px 16px', borderRadius: '8px', display: 'inline-block', marginBottom: '12px' },
  recomTitulo:      { color: '#94a3b8', fontSize: '13px', margin: '0 0 4px 0' },
  recomTexto:       { color: '#f1f5f9', fontSize: '15px', margin: '0 0 12px 0' },
  badges:           { display: 'flex', gap: '8px', marginBottom: '12px' },
  badge:            { backgroundColor: '#0f172a', color: '#10b981', padding: '4px 10px', borderRadius: '6px', fontSize: '12px' },
  notasBox:         { backgroundColor: '#0f172a', borderRadius: '8px', padding: '10px 14px', marginTop: '8px' },
  notasLabel:       { color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' },
  notasTexto:       { color: '#f1f5f9', fontSize: '13px', margin: 0 },
  sinSesion:        { color: '#94a3b8', marginBottom: '12px' },
  boton:            { backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 20px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', width: '100%', marginTop: '12px' },
  label:            { color: '#94a3b8', fontSize: '13px', margin: '12px 0 6px 0' },
  slider:           { width: '100%', accentColor: '#10b981' },
  chips:            { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' },
  chip:             { backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', borderRadius: '20px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer' },
  chipActivo:       { backgroundColor: '#10b981', color: '#fff', border: '1px solid #10b981', borderRadius: '20px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer' },
  input:            { width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '14px', boxSizing: 'border-box' },
  textarea:         { width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' },
  mensajeExito:     { backgroundColor: '#065f46', color: '#6ee7b7', padding: '12px', borderRadius: '8px', marginBottom: '16px', textAlign: 'center' },
  recordatorio:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #334155' },
  recordatorioTipo: { backgroundColor: '#0f172a', color: '#10b981', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' },
  recordatorioMsg:  { color: '#f1f5f9', fontSize: '13px', flex: 1, margin: '0 10px' },
  recordatorioFecha:{ color: '#94a3b8', fontSize: '12px' },
};