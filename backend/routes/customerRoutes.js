import express from 'express';
import {
  listCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer,
} from '../controllers/customerController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, listCustomers)
  .post(protect, createCustomer);

router.route('/:id')
  .get(protect, getCustomer)
  .put(protect, updateCustomer)
  .delete(protect, adminOnly, deleteCustomer);

export default router;
