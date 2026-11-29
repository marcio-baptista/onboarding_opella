import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { productService } from '../services/service';
import { useAuth } from '../context/AuthContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await productService.getAll();

        const items = Array.isArray(response)
          ? response
          : response?.products ?? response?.data ?? [];

        setProducts(items);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/login', { replace: true });
          return;
        }

        setError(err.message || 'Erro ao carregar produtos.');
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [logout, navigate]);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="products-page">

      <header className="products-header">
        <div>
          <span className="brand-symbol small">O</span>
          <strong>OPELLA</strong>
        </div>

        <div className="user-area">
          <span>
            {user?.name || user?.email || 'Usuário'}
          </span>

          <button className="logout-button" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </header>

      <section className="products-content">
        <div className="products-heading">
          <span className="eyebrow">CATÁLOGO</span>
          <h1>Produtos</h1>
          <p>Consulte os produtos disponíveis na plataforma.</p>
        </div>

        {loading && <p>Carregando produtos...</p>}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p>Nenhum produto encontrado.</p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="products-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <span className="product-label">PRODUTO</span>

                <h2>
                  {product.name || product.title || `Produto #${product.id}`}
                </h2>

                <p>
                  {product.description || 'Sem descrição disponível.'}
                </p>

                {product.price !== undefined && (
                  <strong>
                    {Number(product.price).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    })}
                  </strong>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

    </main>
  );
}