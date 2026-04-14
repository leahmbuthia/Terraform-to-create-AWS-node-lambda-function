import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    // persist across page refresh using sessionStorage
    sessionStorage.getItem('auth_token') || null
  );

  const saveToken = (newToken) => {
    setToken(newToken);
    sessionStorage.setItem('auth_token', newToken);
  };

  const logout = () => {
    setToken(null);
    sessionStorage.removeItem('auth_token');
  };

  return (
    <AuthContext.Provider value={{ token, saveToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — use this in any page
export function useAuth() {
  return useContext(AuthContext);
}