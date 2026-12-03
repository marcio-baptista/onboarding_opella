
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { productService } from '../services/service';
import { useAuth } from '../context/AuthContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const [deletedProducts, setDeletedProducts] = useState([]);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: 0,
  });

  async function loadDeletedProducts() {
  try {
    const response = await productService.getDeleted();
    setDeletedProducts(response);
  } catch (err) {
    setError(err.message || 'Erro ao carregar produtos excluídos.');
  }
}

async function handleRestore(product) {
  const confirmed = window.confirm(
    `Deseja restaurar "${product.name}"?`
  );

  if (!confirmed) return;

  try {
    await productService.restore(product.id);

    setDeletedProducts((current) =>
      current.filter((item) => item.id !== product.id)
    );

    const response = await productService.getAll();
    setProducts(response);
  } catch (err) {
    setError(err.message || 'Erro ao restaurar produto.');
  }
}

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const canEdit = ['ADMIN', 'PRODUCT_MANAGER'].includes(user?.role);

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

  function handleEdit(product) {
    setEditingId(product.id);
    setEditError('');

    setForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      stock: product.stock ?? 0,
    });
  }

  

  function handleCancel() {
    setEditingId(null);
    setEditError('');
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleUpdate(event) {
    event.preventDefault();
    setEditError('');

    if (!form.name.trim() || form.price === '') {
      setEditError('Nome e preço são obrigatórios.');
      return;
    }

    if (Number(form.price) < 0 || Number(form.stock) < 0) {
      setEditError('Preço e estoque não podem ser negativos.');
      return;
    }

    try {
      setSaving(true);

      const response = await productService.update(editingId, {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      });

      const updatedProduct = response?.product ?? response;

      setProducts((current) =>
        current.map((product) =>
          product.id === editingId ? updatedProduct : product
        )
      );

      setEditingId(null);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return;
      }

      setEditError(err.message || 'Erro ao atualizar produto.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
  const confirmed = window.confirm(
    `Tem certeza que deseja excluir "${product.name}"?`
  );

  if (!confirmed) return;

  try {
    await productService.delete(product.id);

    setProducts((current) =>
      current.filter((item) => item.id !== product.id)
    );
  } catch (err) {
    if (err.status === 401) {
      logout();
      navigate('/login', { replace: true });
      return;
    }

    setError(err.message || 'Erro ao excluir produto.');
  }
}

  return (
    <main className="products-page">
      <header className="products-header">
        <div>
          <span className="brand-symbol small">O</span>
          <strong>OPELLA</strong>
        </div>

        <div className="user-area">
          <span>{user?.name || user?.email || 'Usuário'}</span>

          <button className="logout-button" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </header>

      <section className="products-content">
        <div className="products-heading">
          <span className="eyebrow">CATÁLOGO</span>
          <h1>Produtos</h1>
          <p>Consulte e gerencie os produtos da plataforma.</p>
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
                {editingId === product.id ? (
                  <form onSubmit={handleUpdate} className="edit-product-form">
                    <span className="product-label">EDITANDO PRODUTO</span>

                    <label>
                      Nome
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </label>

                    <label>
                      Descrição
                      <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                      />
                    </label>

                    <label>
                      Preço (R$)
                      <input
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.price}
                        onChange={handleChange}
                        required
                      />
                    </label>

                    <label>
                      Estoque
                      <input
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        value={form.stock}
                        onChange={handleChange}
                      />
                    </label>

                     
                    {editError && (
                      <div className="error-message" role="alert">
                        {editError}
                      </div>
                    )}

                    <div className="edit-actions">
                      <button type="submit" disabled={saving}>
                        {saving ? 'Salvando...' : 'Salvar alterações'}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={saving}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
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

                    <p>Estoque: {product.stock ?? 0}</p>

                   {canEdit && (
  <button
    className="edit-button"
    onClick={() => handleEdit(product)}
  >
    Editar produto
  </button>
)}

{user?.role === 'ADMIN' && (
  <button
    className="delete-button"
    onClick={() => handleDelete(product)}
  >
    Excluir produto
  </button>
)}
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      
    </main>
  );
}
