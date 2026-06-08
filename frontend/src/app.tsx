import { useAuth } from './hooks/useApi';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';

export function App() {
  const { isAuthenticated, login, logout } = useAuth();

  if (!isAuthenticated) {
    return <Login onLogin={login} />;
  }

  return <Dashboard onLogout={logout} />;
}
