import { useState, useEffect } from 'react';
import { getPaciente, actualizarPerfil } from '../services/apiService';

export default function PerfilModal({ onCerrar, onActualizado }) {
  const [form, setForm] = useState({
    nombre:      '',
    telefono:    '',
    diagnostico: ''
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarPerfil();
  }, []);

  const cargarPerfil = async () => {
    try {
      const res = await getPaciente();
      setForm({
        nombre:      res.data.nombre      || '',
        telefono:    res.data.telefono    || '',
        diagnostico: res.data.diagnostico || ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const handleGuardar = async () => {
    setGuardando(true);
    setMensaje('');
    try {
      await actualizarPerfil(form);
      setMensaje('✓ Perfil actualizado correctamente');
      setTimeout(() => {
        onActualizado(form.nombre);
        onCerrar();
      }, 1200);
    } catch (err) {
      setMensaje('Error al actualizar el perfil');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onCerrar}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        <div style={styles.header}>
          <h3 style={styles.titulo}>Editar Perfil</h3>
          <button style={styles.btnCerrar} onClick={onCerrar}>✕</button>
        </div>

        {cargando ? (
          <p style={styles.cargando}>Cargando...</p>
        ) : (
          <>
            <div style={styles.campo}>
              <label style={styles.label}>Nombre completo</label>
              <input
                style={styles.input}
                type="text"
                value={form.nombre}
                onChange={e => setForm({ ...form, nombre: e.target.value })}
                placeholder="Tu nombre"
              />
            </div>

            <div style={styles.campo}>
              <label style={styles.label}>Teléfono</label>
              <input
                style={styles.input}
                type="text"
                value={form.telefono}
                onChange={e => setForm({ ...form, telefono: e.target.value })}
                placeholder="Ej. 6181234567"
              />
            </div>

            <div style={styles.campo}>
              <label style={styles.label}>Diagnóstico</label>
              <input
                style={styles.input}
                type="text"
                value={form.diagnostico}
                onChange={e => setForm({ ...form, diagnostico: e.target.value })}
                placeholder="Ej. Tendinopatía de cintilla iliotibial"
              />
            </div>

            {mensaje && (
              <p style={{
                ...styles.mensaje,
                color: mensaje.includes('✓') ? '#10b981' : '#f87171'
              }}>
                {mensaje}
              </p>
            )}

            <button
              style={styles.boton}
              onClick={handleGuardar}
              disabled={guardando}
            >
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay:  { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 200 },
  modal:    { backgroundColor: '#1e293b', borderRadius: '20px 20px 0 0', padding: '24px', width: '100%', maxWidth: '600px' },
  header:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  titulo:   { color: '#f1f5f9', fontSize: '18px', fontWeight: 'bold', margin: 0 },
  btnCerrar:{ backgroundColor: '#0f172a', color: '#94a3b8', border: 'none', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontSize: '14px' },
  cargando: { color: '#94a3b8', textAlign: 'center', padding: '20px 0' },
  campo:    { marginBottom: '16px' },
  label:    { color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input:    { width: '100%', padding: '12px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '14px', boxSizing: 'border-box' },
  mensaje:  { textAlign: 'center', fontSize: '14px', margin: '0 0 12px 0' },
  boton:    { backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '14px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', width: '100%' },
};