import { Router } from 'express';

import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

import {
  createProduct,
  deleteProduct,
  updateProduct,
  getProducts,
  getProductById
} from '../controllers/productController.js';

const router = Router();

// Consultar todos os produtos
router.get('/', authenticate, getProducts);

// Consultar um produto pelo ID
router.get('/:id', authenticate, getProductById);

// Cadastrar produto
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'PRODUCT_MANAGER'),
  createProduct
);

// Atualizar produto
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'PRODUCT_MANAGER'),
  updateProduct
);

// Excluir produto
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  deleteProduct
);

export default router;