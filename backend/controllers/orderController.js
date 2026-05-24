import asyncHandler from 'express-async-handler';
import Sale from '../models/Sale.js';

// Orders are sales viewed through an order-tracking lens.
export const listOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 25 } = req.query;
  const query = {};
  if (status && status !== 'all') query.status = status;
  const items = await Sale.find(query)
    .populate('customer', 'name phone')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await Sale.countDocuments(query);
  res.json({ items, total });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Sale.findById(req.params.id).populate('customer');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  res.json(order);
});
