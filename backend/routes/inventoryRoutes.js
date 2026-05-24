import express from 'express';
import { listLogs, lowStock } from '../controllers/inventoryController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/logs', protect, listLogs);
router.get('/low-stock', protect, lowStock);

export default router;
