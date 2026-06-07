import axios from 'axios';
import API_URL from '../config';

const api = axios.create({
  baseURL: API_URL
});

// Agregar token automáticamente a todas las peticiones
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// AUTH
export const registrar  = (datos) => api.post('/auth/registro', datos);
export const loginApi   = (datos) => api.post('/auth/login', datos);
export const getPerfil  = ()      => api.get('/auth/perfil');
export const getPaciente = () => api.get('/auth/paciente');
export const actualizarPerfil = (datos) => api.put('/auth/perfil', datos);

// SESIONES
export const registrarSesion  = (datos) => api.post('/sesiones', datos);
export const getSesiones      = ()      => api.get('/sesiones');
export const getSesionHoy     = ()      => api.get('/sesiones/hoy');

// RECORDATORIOS
export const crearRecordatorio   = (datos) => api.post('/recordatorios', datos);
export const getRecordatorios    = ()      => api.get('/recordatorios');
export const marcarEnviado       = (id)    => api.put(`/recordatorios/${id}`);
export const eliminarRecordatorio = (id)   => api.delete(`/recordatorios/${id}`);

// PROGRESO
export const registrarProgreso = (datos) => api.post('/progreso', datos);
export const getProgreso       = (dias)  => api.get(`/progreso?dias=${dias}`);
// EJERCICIOS
export const getEjercicios = (params) => api.get('/ejercicios', { params });