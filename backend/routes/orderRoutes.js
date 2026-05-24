import express from 'express';
import { listOrders, getOrder } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, listOrders);
router.get('/:id', protect, getOrder);

export default router;
