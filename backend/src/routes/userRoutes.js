import { Router } from 'express';

import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

import {
  getUsers,
  updateUser,
  deleteUser
} from '../controllers/userController.js';

const router = Router();

router.get(
  '/',
  authenticate,
  authorize('ADMIN'),
  getUsers
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  updateUser
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  deleteUser
);

export default router;