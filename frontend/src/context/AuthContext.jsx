import { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(sessionStorage.getItem('token') || null);
  const [usuario, setUsuario] = useState(
    JSON.parse(sessionStorage.getItem('usuario') || 'null')
  );

  const login = (tokenRecibido, usuarioRecibido) => {
    sessionStorage.setItem('token', tokenRecibido);
    sessionStorage.setItem('usuario', JSON.stringify(usuarioRecibido));
    setToken(tokenRecibido);
    setUsuario(usuarioRecibido);
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ token, usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}