import asyncHandler from 'express-async-handler';
import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js';

export const getSummary = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    productCount,
    customerCount,
    salesToday,
    salesThisMonth,
    salesPrevMonth,
    allTimeAgg,
    lowStockProducts,
  ] = await Promise.all([
    Product.countDocuments({ active: true }),
    Customer.countDocuments(),
    Sale.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startOfDay } } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Sale.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Sale.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startOfPrevMonth, $lt: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Sale.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Product.find({ active: true }),
  ]);

  const monthRevenue = salesThisMonth[0]?.total || 0;
  const prevMonthRevenue = salesPrevMonth[0]?.total || 0;
  const growth = prevMonthRevenue
    ? ((monthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100
    : monthRevenue > 0 ? 100 : 0;

  res.json({
    revenueToday: salesToday[0]?.total || 0,
    salesToday: salesToday[0]?.count || 0,
    revenueMonth: monthRevenue,
    salesMonth: salesThisMonth[0]?.count || 0,
    revenueTotal: allTimeAgg[0]?.total || 0,
    salesTotal: allTimeAgg[0]?.count || 0,
    growth: Math.round(growth * 10) / 10,
    productCount,
    customerCount,
    lowStockCount: lowStockProducts.filter(p => p.stock <= p.lowStockThreshold).length,
  });
});

export const getSalesTrend = asyncHandler(async (req, res) => {
  const days = Number(req.query.days || 7);
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);

  const data = await Sale.aggregate([
    { $match: { status: 'completed', createdAt: { $gte: start } } },
    {
      $group: {
        _id: {
          y: { $year: '$createdAt' },
          m: { $month: '$createdAt' },
          d: { $dayOfMonth: '$createdAt' },
        },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
  ]);

  // Build day-by-day series
  const result = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const match = data.find(
      x => x._id.y === d.getFullYear() && x._id.m === d.getMonth() + 1 && x._id.d === d.getDate()
    );
    result.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
      revenue: match?.revenue || 0,
      orders: match?.orders || 0,
    });
  }
  res.json(result);
});

export const getTopProducts = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit || 5);
  const data = await Sale.aggregate([
    { $match: { status: 'completed' } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        sku: { $first: '$items.sku' },
        unitsSold: { $sum: '$items.quantity' },
        revenue: { $sum: '$items.total' },
      },
    },
    { $sort: { unitsSold: -1 } },
    { $limit: limit },
  ]);
  res.json(data);
});

export const getRecentOrders = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit || 5);
  const orders = await Sale.find()
    .populate('customer', 'name')
    .sort('-createdAt')
    .limit(limit);
  res.json(orders);
});
