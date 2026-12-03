import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, Navigate, useNavigate } from 'react-router-dom';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/products" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      await login({ email, password });

      navigate('/products', { replace: true });
    } catch (err) {
      setError(err.message || 'Não foi possível realizar o login.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">

        <div className="brand">
          <span>OPELLA</span>
        </div>

        <div className="login-heading">
          <span className="eyebrow">PORTAL CORPORATIVO</span>

          <h1>Bem-vindo de volta</h1>

          <p>
            Entre com suas credenciais para acessar a plataforma.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">

          <div className="form-group">
            <label htmlFor="email">E-mail corporativo</label>

            <input
              id="email"
              type="email"
              placeholder="seu.email@empresa.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>

            <input
              id="password"
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Autenticando...' : 'Entrar na plataforma'}
          </button>

        </form>

        <footer className="login-footer">
      <p>Acesso restrito a usuários Monks autorizados.</p>

      <p>
        Ainda não possui uma conta?{' '}
        <Link to="/register">Cadastre-se</Link>
      </p>
    </footer>

      </section>
    </main>
  );
}