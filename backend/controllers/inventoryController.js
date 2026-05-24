import asyncHandler from 'express-async-handler';
import InventoryLog from '../models/InventoryLog.js';
import Product from '../models/Product.js';

export const listLogs = asyncHandler(async (req, res) => {
  const { type, page = 1, limit = 50 } = req.query;
  const query = {};
  if (type && type !== 'all') query.type = type;
  const items = await InventoryLog.find(query)
    .populate('product', 'name sku')
    .populate('user', 'name')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await InventoryLog.countDocuments(query);
  res.json({ items, total });
});

export const lowStock = asyncHandler(async (req, res) => {
  const products = await Product.find();
  const low = products.filter(p => p.stock <= p.lowStockThreshold);
  res.json(low);
});
