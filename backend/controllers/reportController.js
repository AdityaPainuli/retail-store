import asyncHandler from 'express-async-handler';
import Sale from '../models/Sale.js';
import Product from '../models/Product.js';

export const salesReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const query = { status: 'completed' };
  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) query.createdAt.$lte = new Date(to);
  }
  const sales = await Sale.find(query).sort('-createdAt');

  const totalRevenue = sales.reduce((s, x) => s + x.total, 0);
  const totalOrders = sales.length;
  const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;

  res.json({
    summary: {
      totalRevenue,
      totalOrders,
      avgOrder: Math.round(avgOrder * 100) / 100,
    },
    sales,
  });
});

export const monthlyRevenueReport = asyncHandler(async (req, res) => {
  const months = Number(req.query.months || 6);
  const start = new Date();
  start.setMonth(start.getMonth() - (months - 1));
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const data = await Sale.aggregate([
    { $match: { status: 'completed', createdAt: { $gte: start } } },
    {
      $group: {
        _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { '_id.y': 1, '_id.m': 1 } },
  ]);

  const result = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(start);
    d.setMonth(start.getMonth() + i);
    const match = data.find(x => x._id.y === d.getFullYear() && x._id.m === d.getMonth() + 1);
    result.push({
      label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      revenue: match?.revenue || 0,
      orders: match?.orders || 0,
    });
  }
  res.json(result);
});

export const inventoryReport = asyncHandler(async (req, res) => {
  const products = await Product.find().sort('-stock');
  const totalStockValue = products.reduce((s, p) => s + p.stock * p.buyingPrice, 0);
  const totalRetailValue = products.reduce((s, p) => s + p.stock * p.sellingPrice, 0);
  res.json({
    summary: {
      totalProducts: products.length,
      totalStockValue: Math.round(totalStockValue * 100) / 100,
      totalRetailValue: Math.round(totalRetailValue * 100) / 100,
      lowStock: products.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold).length,
      outOfStock: products.filter(p => p.stock <= 0).length,
    },
    products,
  });
});
