import express from 'express';
import {
  listProducts, getProduct, createProduct, updateProduct, deleteProduct, adjustStock,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, listProducts)
  .post(protect, adminOnly, createProduct);

router.route('/:id')
  .get(protect, getProduct)
  .put(protect, adminOnly, updateProduct)
  .delete(protect, adminOnly, deleteProduct);

router.post('/:id/adjust-stock', protect, adjustStock);

export default router;
