import express from 'express';
import {
  getSummary, getSalesTrend, getTopProducts, getRecentOrders,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/summary', protect, getSummary);
router.get('/sales-trend', protect, getSalesTrend);
router.get('/top-products', protect, getTopProducts);
router.get('/recent-orders', protect, getRecentOrders);

export default router;
