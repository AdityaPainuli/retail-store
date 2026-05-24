import asyncHandler from 'express-async-handler';
import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js';
import InventoryLog from '../models/InventoryLog.js';
import { generateInvoiceNo } from '../utils/generateInvoice.js';

// @desc   Create new sale (POS checkout)
// @route  POST /api/sales
export const createSale = asyncHandler(async (req, res) => {
  const {
    items = [],
    customer: customerId,
    customerName,
    discount = 0,
    tax = 0,
    paymentMethod = 'cash',
    notes = '',
  } = req.body;

  if (!items.length) {
    res.status(400);
    throw new Error('Cart cannot be empty');
  }

  const enrichedItems = [];
  let subtotal = 0;

  for (const it of items) {
    const product = await Product.findById(it.product);
    if (!product) {
      res.status(404);
      throw new Error(`Product not found: ${it.product}`);
    }
    if (product.stock < it.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}`);
    }
    const lineTotal = product.sellingPrice * it.quantity;
    subtotal += lineTotal;
    enrichedItems.push({
      product: product._id,
      name: product.name,
      sku: product.sku,
      quantity: it.quantity,
      unitPrice: product.sellingPrice,
      total: lineTotal,
    });
  }

  const total = Math.max(0, subtotal - Number(discount) + Number(tax));

  const sale = await Sale.create({
    invoiceNo: generateInvoiceNo(),
    customer: customerId || undefined,
    customerName: customerName || 'Walk-in Customer',
    items: enrichedItems,
    subtotal,
    discount,
    tax,
    total,
    paymentMethod,
    soldBy: req.user?._id,
    notes,
  });

  // decrement stock + log
  for (const it of enrichedItems) {
    const product = await Product.findById(it.product);
    const previousStock = product.stock;
    product.stock = previousStock - it.quantity;
    await product.save();
    await InventoryLog.create({
      product: product._id,
      type: 'sale',
      quantity: -it.quantity,
      previousStock,
      newStock: product.stock,
      reference: sale.invoiceNo,
      user: req.user?._id,
    });
  }

  // update customer totals
  if (customerId) {
    await Customer.findByIdAndUpdate(customerId, {
      $inc: {
        totalSpent: total,
        totalOrders: 1,
        loyaltyPoints: Math.floor(total / 100),
      },
    });
  }

  res.status(201).json(sale);
});

// @desc   List sales
export const listSales = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    from,
    to,
    page = 1,
    limit = 25,
  } = req.query;

  const query = {};
  if (search) query.invoiceNo = { $regex: search, $options: 'i' };
  if (status && status !== 'all') query.status = status;
  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) query.createdAt.$lte = new Date(to);
  }

  const items = await Sale.find(query)
    .populate('customer', 'name phone')
    .populate('soldBy', 'name')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await Sale.countDocuments(query);
  res.json({ items, total });
});

// @desc   Get single sale
export const getSale = asyncHandler(async (req, res) => {
  const sale = await Sale.findById(req.params.id)
    .populate('customer')
    .populate('soldBy', 'name email');
  if (!sale) { res.status(404); throw new Error('Sale not found'); }
  res.json(sale);
});

// @desc   Update sale status (cancel/return)
export const updateSaleStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const sale = await Sale.findById(req.params.id);
  if (!sale) { res.status(404); throw new Error('Sale not found'); }

  if (['cancelled', 'returned'].includes(status) && sale.status === 'completed') {
    // restore stock
    for (const it of sale.items) {
      const product = await Product.findById(it.product);
      if (product) {
        const previousStock = product.stock;
        product.stock = previousStock + it.quantity;
        await product.save();
        await InventoryLog.create({
          product: product._id,
          type: 'return',
          quantity: it.quantity,
          previousStock,
          newStock: product.stock,
          reference: sale.invoiceNo,
          user: req.user?._id,
        });
      }
    }
  }

  sale.status = status;
  await sale.save();
  res.json(sale);
});
