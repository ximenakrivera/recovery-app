const API_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:3000/api'
  : `http://192.168.1.11:3000/api`;

export default API_URL;