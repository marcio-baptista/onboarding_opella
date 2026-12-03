import { Router } from 'express';

import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

import {
  createProduct,
  deleteProduct,
  updateProduct,
  getProducts,
  getProductById,
  restoreProduct,
  getDeletedProducts
} from '../controllers/productController.js';

const router = Router();


router.get('/', authenticate, getProducts);

router.get('/:id', authenticate, getProductById);

router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  deleteProduct
);

router.get(
  '/deleted',
  authenticate,
  authorize('ADMIN'),
  getDeletedProducts
);

router.patch(
  '/:id/restore',
  authenticate,
  authorize('ADMIN'),
  restoreProduct
);


export default router;