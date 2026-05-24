import express from 'express';
import { listCategories, createCategory, deleteCategory } from '../controllers/categoryController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, listCategories)
  .post(protect, adminOnly, createCategory);

router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
