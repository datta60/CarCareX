import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import API from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => API.getUser());
  const [token, setToken] = useState(() => API.getToken());
  const [unreadCount, setUnreadCount] = useState(0);
  const [threadUnreadCounts, setThreadUnreadCounts] = useState({});

  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
      setUnreadCount(0);
      setThreadUnreadCounts({});
    };

    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, []);

  // ── Heartbeat to keep user presence alive (approx every 30s) ──
  useEffect(() => {
    if (!token) return;

    const sendHeartbeat = () => {
      API.post('/auth/heartbeat').catch(() => {});
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 30000);

    return () => clearInterval(interval);
  }, [token]);

  // ── Unread Message Notifications Polling (~4s) ──
  const fetchUnread = useCallback(async () => {
    if (!token) return;
    try {
      const res = await API.get('/messages/unread-count');
      if (res && typeof res.count === 'number') {
        setUnreadCount(res.count);
        setThreadUnreadCounts(res.threadCounts || {});
      }
    } catch (_) {}
  }, [token]);

  useEffect(() => {
    if (!token) {
      setUnreadCount(0);
      setThreadUnreadCounts({});
      return;
    }

    fetchUnread();
    const interval = setInterval(fetchUnread, 4000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchUnread();
        API.post('/auth/heartbeat').catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [token, fetchUnread]);

  const login = (userData, jwtToken) => {
    API.setSession(jwtToken, userData);
    setUser(userData);
    setToken(jwtToken);
    API.post('/auth/heartbeat').catch(() => {});
    fetchUnread();
  };

  const logout = async () => {
    try {
      await API.post('/auth/logout');
    } catch (_) {}
    API.clearSession();
    setUser(null);
    setToken(null);
    setUnreadCount(0);
    setThreadUnreadCounts({});
  };

  const updateUser = (updatedUser) => {
    localStorage.setItem('carcarex_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        unreadCount,
        threadUnreadCounts,
        refreshUnread: fetchUnread,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
