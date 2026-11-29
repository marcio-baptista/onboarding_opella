import { createContext, useContext, useState } from 'react';
import { authService } from '../services/service';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem('opella_token')
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('opella_user'));
    } catch {
      return null;
    }
  });

  async function login(credentials) {
    const response = await authService.login(credentials);

    if (!response?.token) {
      throw new Error('A API não retornou um token de autenticação.');
    }

    localStorage.setItem('opella_token', response.token);

    if (response.user) {
      localStorage.setItem(
        'opella_user',
        JSON.stringify(response.user)
      );
    }

    setToken(response.token);
    setUser(response.user ?? null);

    return response;
  }

  function logout() {
    localStorage.removeItem('opella_token');
    localStorage.removeItem('opella_user');

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout,
        isAuthenticated: Boolean(token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }

  return context;
}