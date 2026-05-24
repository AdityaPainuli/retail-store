import express from 'express';
import { createSale, listSales, getSale, updateSaleStatus } from '../controllers/saleController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, listSales).post(protect, createSale);
router.get('/:id', protect, getSale);
router.put('/:id/status', protect, updateSaleStatus);

export default router;
