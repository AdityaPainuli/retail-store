import express from 'express';
import {
  salesReport, monthlyRevenueReport, inventoryReport,
} from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/sales', protect, salesReport);
router.get('/monthly-revenue', protect, monthlyRevenueReport);
router.get('/inventory', protect, inventoryReport);

export default router;
