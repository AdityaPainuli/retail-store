import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';

export const listCategories = asyncHandler(async (req, res) => {
  const items = await Category.find().sort('name');
  res.json(items);
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name) { res.status(400); throw new Error('Name required'); }
  const cat = await Category.create({ name, description });
  res.status(201).json(cat);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) { res.status(404); throw new Error('Category not found'); }
  await cat.deleteOne();
  res.json({ message: 'Category deleted' });
});
