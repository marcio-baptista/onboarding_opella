const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('opella_token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type');
  const data = contentType?.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const error = new Error(
      data?.message || `Erro HTTP ${response.status}`
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

export const authService = {
  login(credentials) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  register(userData) {
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
};

export const productService = {
  getAll() {
    return request('/api/products');
  },

  update(id, productData) {
    return request(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  delete(id) {
    return request(`/api/products/${id}`, {
      method: 'DELETE',
    });
  },

  getDeleted() {
  return request('/api/products/deleted');
},

restore(id) {
  return request(`/api/products/${id}/restore`, {
    method: 'PATCH',
  });
},
};