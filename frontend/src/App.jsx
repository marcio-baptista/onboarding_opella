import { Navigate, Route, Routes } from 'react-router-dom';

import Login from './pages/Login';
import Products from './pages/Products';
import Register from './pages/Register';

import ProtectedRoute from './components/ProtectedRoute';

import './styles/index.css';

export default function App() {
  return (
    <Routes>

      <Route path="/login" element={<Login />} />

      <Route
        path="/products"
        element={
          <ProtectedRoute>
            <Products />
          </ProtectedRoute>
        }
      />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/register" element={<Register />} />

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}