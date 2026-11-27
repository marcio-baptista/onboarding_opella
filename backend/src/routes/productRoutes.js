import { Router } from 'express';

import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

import {
  createProduct,
  deleteProduct,
  updateProduct,
  getProducts
} from '../controllers/productController.js';

const router = Router();

router.get(
  '/',
  authenticate,
  getProducts
);

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'PRODUCT_MANAGER'),
  createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'PRODUCT_MANAGER'),
  updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  deleteProduct
);

export default router;