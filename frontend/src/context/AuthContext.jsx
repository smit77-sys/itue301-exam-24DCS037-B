import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function loadStoredAuth() {
  try {
    const token = localStorage.getItem('medislot_token');
    const rawUser = localStorage.getItem('medislot_user');
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (token && user) {
      return { user, token, role: user.role || null };
    }
  } catch {
    // Ignore invalid stored JSON
  }
  return { user: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  const login = (userData, jwtToken) => {
    localStorage.setItem('medislot_token', jwtToken);
    localStorage.setItem('medislot_user', JSON.stringify(userData));
    setAuth({
      user: userData,
      token: jwtToken,
      role: userData?.role || null,
    });
  };

  const logout = () => {
    localStorage.removeItem('medislot_token');
    localStorage.removeItem('medislot_user');
    setAuth({ user: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ user: auth.user, token: auth.token, role: auth.role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
