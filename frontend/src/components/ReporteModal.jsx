import { useState } from 'react';
import { getProgreso, getPaciente } from '../services/apiService';
import jsPDF from 'jspdf';

export default function ReporteModal({ onCerrar }) {
  const [dias, setDias] = useState(7);
  const [generando, setGenerando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const generarPDF = async () => {
    setGenerando(true);
    setMensaje('');
    try {
      const [progresoRes, pacienteRes] = await Promise.all([
        getProgreso(dias),
        getPaciente()
      ]);

      const progreso = progresoRes.data;
      const paciente = pacienteRes.data;

      const doc = new jsPDF();
      const verde = [16, 185, 129];
      const oscuro = [15, 23, 42];
      const gris   = [148, 163, 184];

      // Fondo header
      doc.setFillColor(...oscuro);
      doc.rect(0, 0, 210, 40, 'F');

      // Título
      doc.setTextColor(...verde);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('Recovery App', 14, 18);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('Reporte de Progreso de Rehabilitación', 14, 30);

      // Fecha
      doc.setTextColor(...gris);
      doc.setFontSize(9);
      doc.text(`Generado: ${new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 14, 38);

      // Datos del paciente
      doc.setFillColor(30, 41, 59);
      doc.rect(0, 44, 210, 35, 'F');

      doc.setTextColor(...verde);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('DATOS DEL PACIENTE', 14, 54);

      doc.setTextColor(241, 245, 249);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Nombre: ${paciente.nombre}`, 14, 63);
      doc.text(`Email: ${paciente.email}`, 14, 70);
      doc.text(`Diagnóstico: ${paciente.diagnostico}`, 14, 77);

      // Resumen estadístico
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 83, 210, 40, 'F');

      doc.setTextColor(...verde);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('RESUMEN DEL PERÍODO', 14, 93);

      // Cajas de estadísticas
      const stats = [
        { label: 'Dolor Promedio', valor: progreso.promedioDolor || '—' },
        { label: 'Total Sesiones', valor: progreso.totalSesiones || 0 },
        { label: 'Período', valor: `${dias} días` },
      ];

      stats.forEach((stat, i) => {
        const x = 14 + i * 65;
        doc.setFillColor(30, 41, 59);
        doc.roundedRect(x, 97, 58, 20, 3, 3, 'F');
        doc.setTextColor(...verde);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(String(stat.valor), x + 29, 108, { align: 'center' });
        doc.setTextColor(...gris);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(stat.label, x + 29, 114, { align: 'center' });
      });

      // Historial de sesiones
      let y = 130;
      doc.setTextColor(...verde);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('HISTORIAL DE SESIONES', 14, y);
      y += 8;

      // Headers tabla
      doc.setFillColor(30, 41, 59);
      doc.rect(14, y, 182, 8, 'F');
      doc.setTextColor(241, 245, 249);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text('FECHA', 18, y + 5.5);
      doc.text('DOLOR', 70, y + 5.5);
      doc.text('TRATAMIENTO', 110, y + 5.5);
      y += 8;

      if (progreso.sesiones && progreso.sesiones.length > 0) {
        progreso.sesiones.forEach((s, i) => {
          if (y > 270) return;
          const bgColor = i % 2 === 0 ? [15, 23, 42] : [22, 33, 52];
          doc.setFillColor(...bgColor);
          doc.rect(14, y, 182, 8, 'F');

          doc.setTextColor(241, 245, 249);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);

          const fecha = new Date(s.dia).toLocaleDateString('es-MX', {
            weekday: 'short', month: 'short', day: 'numeric'
          });
          doc.text(fecha, 18, y + 5.5);

          // Color según nivel de dolor
          if (s.nivelDolor >= 7)      doc.setTextColor(248, 113, 113);
          else if (s.nivelDolor >= 4) doc.setTextColor(251, 191, 36);
          else                        doc.setTextColor(...verde);

          doc.text(`${s.nivelDolor}/10`, 70, y + 5.5);
          doc.setTextColor(241, 245, 249);
          doc.text(s.tratamientoHoy || 'NINGUNA', 110, y + 5.5);
          y += 8;
        });
      } else {
        doc.setTextColor(...gris);
        doc.setFontSize(9);
        doc.text('No hay sesiones registradas en este período', 14, y + 6);
        y += 12;
      }

      // Pie de página
      doc.setFillColor(...oscuro);
      doc.rect(0, 285, 210, 12, 'F');
      doc.setTextColor(...gris);
      doc.setFontSize(7);
      doc.text('Recovery App — Sistema de Rehabilitación de Lesiones Musculares', 105, 292, { align: 'center' });

      // Descargar
      doc.save(`reporte_recovery_${dias}dias.pdf`);
      setMensaje('✓ PDF descargado correctamente');
      setTimeout(() => onCerrar(), 1500);

    } catch (err) {
      console.error(err);
      setMensaje('Error al generar el reporte');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onCerrar}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        <div style={styles.header}>
          <h3 style={styles.titulo}>Exportar Reporte PDF</h3>
          <button style={styles.btnCerrar} onClick={onCerrar}>✕</button>
        </div>

        <p style={styles.desc}>
          Genera un reporte de tu progreso de rehabilitación para compartir con tu fisioterapeuta.
        </p>

        <p style={styles.label}>Período del reporte:</p>
        <div style={styles.chips}>
          {[7, 14, 30].map(d => (
            <button
              key={d}
              style={dias === d ? styles.chipActivo : styles.chip}
              onClick={() => setDias(d)}
            >
              Últimos {d} días
            </button>
          ))}
        </div>

        <div style={styles.preview}>
          <span style={styles.previewIcono}>📄</span>
          <div>
            <p style={styles.previewTitulo}>Reporte de Progreso</p>
            <p style={styles.previewDesc}>Incluye: datos del paciente, estadísticas y historial de sesiones de los últimos {dias} días.</p>
          </div>
        </div>

        {mensaje && (
          <p style={{
            ...styles.mensaje,
            color: mensaje.includes('✓') ? '#10b981' : '#f87171'
          }}>
            {mensaje}
          </p>
        )}

        <button style={styles.boton} onClick={generarPDF} disabled={generando}>
          {generando ? 'Generando PDF...' : '⬇️ Descargar PDF'}
        </button>

      </div>
    </div>
  );
}

const styles = {
  overlay:       { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 200 },
  modal:         { backgroundColor: '#1e293b', borderRadius: '20px 20px 0 0', padding: '24px', width: '100%', maxWidth: '600px' },
  header:        { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  titulo:        { color: '#f1f5f9', fontSize: '18px', fontWeight: 'bold', margin: 0 },
  btnCerrar:     { backgroundColor: '#0f172a', color: '#94a3b8', border: 'none', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontSize: '14px' },
  desc:          { color: '#94a3b8', fontSize: '13px', marginBottom: '16px' },
  label:         { color: '#94a3b8', fontSize: '12px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  chips:         { display: 'flex', gap: '8px', marginBottom: '16px' },
  chip:          { backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', borderRadius: '20px', padding: '8px 16px', fontSize: '13px', cursor: 'pointer' },
  chipActivo:    { backgroundColor: '#10b981', color: '#fff', border: '1px solid #10b981', borderRadius: '20px', padding: '8px 16px', fontSize: '13px', cursor: 'pointer', fontWeight: 'bold' },
  preview:       { backgroundColor: '#0f172a', borderRadius: '10px', padding: '14px', display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' },
  previewIcono:  { fontSize: '32px' },
  previewTitulo: { color: '#f1f5f9', fontSize: '14px', fontWeight: 'bold', margin: '0 0 4px 0' },
  previewDesc:   { color: '#94a3b8', fontSize: '12px', margin: 0 },
  mensaje:       { textAlign: 'center', fontSize: '14px', margin: '0 0 12px 0' },
  boton:         { backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '14px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', width: '100%' },
};