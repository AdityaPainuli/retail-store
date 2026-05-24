import asyncHandler from 'express-async-handler';
import Customer from '../models/Customer.js';
import Sale from '../models/Sale.js';

export const listCustomers = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 50 } = req.query;
  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  const items = await Customer.find(query)
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await Customer.countDocuments(query);
  res.json({ items, total });
});

export const getCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  const history = await Sale.find({ customer: customer._id }).sort('-createdAt').limit(50);
  res.json({ customer, history });
});

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.create(req.body);
  res.status(201).json(customer);
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  res.json(customer);
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  await customer.deleteOne();
  res.json({ message: 'Customer deleted' });
});
