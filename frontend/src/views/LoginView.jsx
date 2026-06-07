import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { loginApi, registrar } from '../services/apiService';

export default function LoginView({ onLogin }) {
  const { login } = useAuth();
  const [modo, setModo] = useState('login'); // 'login' o 'registro'
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    diagnostico: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      let respuesta;

      if (modo === 'login') {
        respuesta = await loginApi({
          email:    form.email,
          password: form.password
        });
      } else {
        respuesta = await registrar({
          nombre:      form.nombre,
          email:       form.email,
          password:    form.password,
          telefono:    form.telefono,
          diagnostico: form.diagnostico,
          rol:         'PACIENTE'
        });
      }

      login(respuesta.data.token, respuesta.data.usuario);
      onLogin();

    } catch (err) {
      setError(err.response?.data?.error || 'Error al conectar con el servidor');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.titulo}>Recovery App</h1>
        <p style={styles.subtitulo}>Sistema de Rehabilitación de Lesiones</p>

        <div style={styles.tabs}>
          <button
            style={modo === 'login' ? styles.tabActivo : styles.tab}
            onClick={() => setModo('login')}
          >
            Iniciar Sesión
          </button>
          <button
            style={modo === 'registro' ? styles.tabActivo : styles.tab}
            onClick={() => setModo('registro')}
          >
            Registrarse
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {modo === 'registro' && (
            <>
              <input
                style={styles.input}
                type="text"
                name="nombre"
                placeholder="Nombre completo"
                value={form.nombre}
                onChange={handleChange}
                required
              />
              <input
                style={styles.input}
                type="text"
                name="telefono"
                placeholder="Teléfono (opcional)"
                value={form.telefono}
                onChange={handleChange}
              />
              <input
                style={styles.input}
                type="text"
                name="diagnostico"
                placeholder="Diagnóstico (ej. Tendinopatía cintilla iliotibial)"
                value={form.diagnostico}
                onChange={handleChange}
                required
              />
            </>
          )}

          <input
            style={styles.input}
            type="email"
            name="email"
            placeholder="Correo electrónico"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            style={styles.input}
            type="password"
            name="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={handleChange}
            required
          />

          {error && <p style={styles.error}>{error}</p>}

          <button style={styles.boton} type="submit" disabled={cargando}>
            {cargando ? 'Cargando...' : modo === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight:       '100vh',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: '#0f172a',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius:    '16px',
    padding:         '40px',
    width:           '100%',
    maxWidth:        '420px',
    boxShadow:       '0 4px 24px rgba(0,0,0,0.4)',
  },
  titulo: {
    color:      '#10b981',
    textAlign:  'center',
    fontSize:   '28px',
    margin:     '0 0 8px 0',
  },
  subtitulo: {
    color:      '#94a3b8',
    textAlign:  'center',
    fontSize:   '14px',
    margin:     '0 0 24px 0',
  },
  tabs: {
    display:         'flex',
    marginBottom:    '24px',
    backgroundColor: '#0f172a',
    borderRadius:    '8px',
    padding:         '4px',
  },
  tab: {
    flex:            1,
    padding:         '8px',
    border:          'none',
    backgroundColor: 'transparent',
    color:           '#94a3b8',
    borderRadius:    '6px',
    cursor:          'pointer',
    fontSize:        '14px',
  },
  tabActivo: {
    flex:            1,
    padding:         '8px',
    border:          'none',
    backgroundColor: '#10b981',
    color:           '#fff',
    borderRadius:    '6px',
    cursor:          'pointer',
    fontSize:        '14px',
    fontWeight:      'bold',
  },
  form: {
    display:       'flex',
    flexDirection: 'column',
    gap:           '12px',
  },
  input: {
    padding:         '12px',
    borderRadius:    '8px',
    border:          '1px solid #334155',
    backgroundColor: '#0f172a',
    color:           '#f1f5f9',
    fontSize:        '14px',
    outline:         'none',
  },
  boton: {
    padding:         '12px',
    backgroundColor: '#10b981',
    color:           '#fff',
    border:          'none',
    borderRadius:    '8px',
    fontSize:        '16px',
    fontWeight:      'bold',
    cursor:          'pointer',
    marginTop:       '8px',
  },
  error: {
    color:     '#f87171',
    fontSize:  '13px',
    textAlign: 'center',
    margin:    '0',
  }
};