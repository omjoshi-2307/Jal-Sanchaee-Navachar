/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        console.warn('[JalSanchaee] Firebase authentication initialization timed out.');
        setLoading(false);
      }
    }, 10000);

    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        if (!active) return;
        clearTimeout(timer);
        setUser(currentUser);
        setLoading(false);
      },
      error => {
        if (!active) return;
        clearTimeout(timer);
        console.error('[JalSanchaee] Authentication state listener failed:', error);
        setUser(null);
        setLoading(false);
      },
    );

    return () => {
      active = false;
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isVerified: !!user && user.emailVerified,
    logout: authService.logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: 'var(--bg-main)',
        }}>
          <div className="animate-spin" style={{
            width: '40px',
            height: '40px',
            border: '4px solid var(--primary)',
            borderTopColor: 'transparent',
            borderRadius: '50%',
          }} />
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
