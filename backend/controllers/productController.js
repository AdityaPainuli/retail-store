import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';

// @desc   List products with search/filter/pagination
// @route  GET /api/products
export const listProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category,
    status,
    page = 1,
    limit = 20,
    sort = '-createdAt',
  } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }
  if (category && category !== 'all') query.category = category;

  let products = await Product.find(query)
    .sort(sort)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  if (status === 'low') {
    products = products.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold);
  } else if (status === 'out') {
    products = products.filter(p => p.stock <= 0);
  }

  const total = await Product.countDocuments(query);
  res.json({ items: products, total, page: Number(page), limit: Number(limit) });
});

// @desc   Get single product
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  res.json(product);
});

// @desc   Create product
export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  if (product.stock > 0) {
    await InventoryLog.create({
      product: product._id,
      type: 'restock',
      quantity: product.stock,
      previousStock: 0,
      newStock: product.stock,
      note: 'Initial stock',
      user: req.user?._id,
    });
  }
  res.status(201).json(product);
});

// @desc   Update product
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }

  const previousStock = product.stock;
  Object.assign(product, req.body);
  const updated = await product.save();

  if (req.body.stock !== undefined && req.body.stock !== previousStock) {
    await InventoryLog.create({
      product: updated._id,
      type: 'adjustment',
      quantity: updated.stock - previousStock,
      previousStock,
      newStock: updated.stock,
      note: 'Manual stock update',
      user: req.user?._id,
    });
  }
  res.json(updated);
});

// @desc   Delete product
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  await product.deleteOne();
  res.json({ message: 'Product deleted' });
});

// @desc   Adjust stock (restock or adjustment)
// @route  POST /api/products/:id/adjust-stock
export const adjustStock = asyncHandler(async (req, res) => {
  const { quantity, type = 'restock', note = '' } = req.body;
  const qty = Number(quantity);
  if (!qty) { res.status(400); throw new Error('Quantity required'); }

  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }

  const previousStock = product.stock;
  product.stock = Math.max(0, previousStock + qty);
  await product.save();

  await InventoryLog.create({
    product: product._id,
    type,
    quantity: qty,
    previousStock,
    newStock: product.stock,
    note,
    user: req.user?._id,
  });

  res.json(product);
});
