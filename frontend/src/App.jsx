import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import ProgresoView from './views/ProgresoView';
import RecordatoriosView from './views/RecordatoriosView';
import EjerciciosView from './views/EjerciciosView';
import PerfilModal from './components/PerfilModal';
import { useEffect } from 'react';
import { iniciarVerificacionPeriodica, solicitarPermiso } from './services/notificacionesService';

function AppContent() {
  const { token, usuario, logout } = useAuth();
  const [pantalla, setPantalla] = useState('dashboard');
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [nombreUsuario, setNombreUsuario] = useState(usuario?.nombre || '');
 useEffect(() => {
  if (token) {
    solicitarPermiso();
    const intervalo = iniciarVerificacionPeriodica();
    return () => clearInterval(intervalo);
  }
}, [token]);
  if (!token) {
    return <LoginView onLogin={() => setPantalla('dashboard')} />;
  }

  return (
    <div style={styles.app}>

      {/* Header superior */}
<header style={styles.header}>
  <div style={styles.headerLogo}>
    <span style={styles.logoIcon}>🩹</span>
    <span style={styles.logoTexto}>Recovery App</span>
  </div>
  <div style={styles.headerUsuario}>
    <button
      style={styles.btnPerfil}
      onClick={() => setMostrarPerfil(true)}
    >
      ⚙️ {nombreUsuario.split(' ')[0]}
    </button>
    <button style={styles.btnSalir} onClick={logout}>Salir</button>
  </div>
</header>

{/* Modal perfil */}
{mostrarPerfil && (
  <PerfilModal
    onCerrar={() => setMostrarPerfil(false)}
    onActualizado={(nuevoNombre) => setNombreUsuario(nuevoNombre)}
  />
)}

      {/* Contenido */}
      <div style={styles.contenido}>
        {pantalla === 'dashboard'     && <DashboardView />}
        {pantalla === 'progreso'      && <ProgresoView />}
        {pantalla === 'recordatorios' && <RecordatoriosView />}
        {pantalla === 'ejercicios'    && <EjerciciosView />}
      </div>

      {/* Navegación inferior */}
      <nav style={styles.nav}>
        {[
          { id: 'dashboard',     icon: '🏠', label: 'Inicio' },
          { id: 'progreso',      icon: '📈', label: 'Progreso' },
          { id: 'ejercicios',    icon: '💪', label: 'Ejercicios' },
          { id: 'recordatorios', icon: '🔔', label: 'Recordatorios' },
        ].map(item => (
          <button
            key={item.id}
            style={pantalla === item.id ? styles.navBtnActivo : styles.navBtn}
            onClick={() => setPantalla(item.id)}
          >
            <span style={styles.navIcon}>{item.icon}</span>
            <span style={{
              ...styles.navLabel,
              color: pantalla === item.id ? '#10b981' : '#94a3b8'
            }}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const styles = {
  app:           { backgroundColor: '#0f172a', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  header:        { backgroundColor: '#1e293b', borderBottom: '1px solid #334155', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 },
  headerLogo:    { display: 'flex', alignItems: 'center', gap: '8px' },
  logoIcon:      { fontSize: '22px' },
  logoTexto:     { color: '#10b981', fontWeight: 'bold', fontSize: '18px' },
  headerUsuario: { display: 'flex', alignItems: 'center', gap: '10px' },
  usuarioRol:    { backgroundColor: '#0f172a', color: '#94a3b8', fontSize: '11px', padding: '3px 8px', borderRadius: '6px' },
  btnSalir:      { backgroundColor: '#450a0a', color: '#f87171', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px' },
  contenido:     { flex: 1, overflowY: 'auto', paddingBottom: '80px', paddingTop: '8px' },
  nav:           { position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: '#1e293b', borderTop: '1px solid #334155', display: 'flex', justifyContent: 'space-around', padding: '8px 0', zIndex: 100 },
  navBtn:        { display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: '6px 20px', borderRadius: '8px' },
  navBtnActivo:  { display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: '6px 20px', borderRadius: '8px', borderTop: '2px solid #10b981' },
  navIcon:       { fontSize: '22px' },
  navLabel:      { fontSize: '11px', marginTop: '3px' },
  btnPerfil: { backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px' },
};