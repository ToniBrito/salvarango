import { useState, useEffect } from 'react';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './pages/Dashboard';
import { api } from './services/api';

export function App() {
  const [usuario, setUsuario] = useState<{ token: string; nome: string; email: string } | null>(null);
  const [iniciando, setIniciando] = useState(true);

  useEffect(() => {
    // Tenta restaurar sessão prévia
    const userSalvo = localStorage.getItem('salvarango_user');
    const tokenSalvo = localStorage.getItem('salvarango_token');

    if (tokenSalvo && userSalvo) {
      try {
        const parsed = JSON.parse(userSalvo);
        setUsuario(parsed);
        // Valida no backend em segundo plano
        api.getMe()
          .then((me) => {
            setUsuario({ token: tokenSalvo, nome: me.nome, email: me.email });
          })
          .catch(() => {
            // Se o token estiver expirado, desloga
            handleLogout();
          });
      } catch {
        handleLogout();
      }
    }
    setIniciando(false);

    // Ouve evento de não autorizado (401)
    const handleUnauthorized = () => {
      handleLogout();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const handleLogout = () => {
    api.clearToken();
    setUsuario(null);
  };

  const handleLoginSuccess = (dados: { token: string; nome: string; email: string }) => {
    setUsuario(dados);
  };

  if (iniciando) {
    return null;
  }

  return (
    <div className="app-root">
      {!usuario ? (
        <AuthPage onLoginSuccess={handleLoginSuccess} />
      ) : (
        <Dashboard usuario={usuario} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
