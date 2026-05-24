import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import Customer from './models/Customer.js';
import Sale from './models/Sale.js';
import InventoryLog from './models/InventoryLog.js';
import { generateInvoiceNo } from './utils/generateInvoice.js';

dotenv.config();

const categories = [
  { name: 'Beverages', description: 'Drinks, juices, coffee' },
  { name: 'Snacks', description: 'Packaged snacks and chips' },
  { name: 'Dairy', description: 'Milk, cheese, butter' },
  { name: 'Bakery', description: 'Bread, buns, cakes' },
  { name: 'Personal Care', description: 'Soap, shampoo, skincare' },
  { name: 'Household', description: 'Cleaning supplies' },
  { name: 'Stationery', description: 'Notebooks, pens, paper' },
];

const productSeed = [
  { name: 'Coca Cola 500ml', sku: 'BEV-COC-500', category: 'Beverages', buyingPrice: 25, sellingPrice: 40, stock: 120, supplier: 'CocaCola Co.' },
  { name: 'Pepsi 1L', sku: 'BEV-PEP-1L', category: 'Beverages', buyingPrice: 45, sellingPrice: 65, stock: 80, supplier: 'PepsiCo' },
  { name: 'Nescafe Classic 100g', sku: 'BEV-NES-100', category: 'Beverages', buyingPrice: 180, sellingPrice: 245, stock: 35, supplier: 'Nestle' },
  { name: 'Tropicana Orange 1L', sku: 'BEV-TRO-1L', category: 'Beverages', buyingPrice: 90, sellingPrice: 130, stock: 4, supplier: 'PepsiCo', lowStockThreshold: 5 },

  { name: 'Lays Classic 90g', sku: 'SNK-LAY-90', category: 'Snacks', buyingPrice: 15, sellingPrice: 25, stock: 200, supplier: 'PepsiCo' },
  { name: 'Kurkure Masala 80g', sku: 'SNK-KUR-80', category: 'Snacks', buyingPrice: 12, sellingPrice: 20, stock: 150, supplier: 'PepsiCo' },
  { name: 'Oreo Biscuits 120g', sku: 'SNK-ORE-120', category: 'Snacks', buyingPrice: 22, sellingPrice: 35, stock: 90, supplier: 'Mondelez' },
  { name: 'Bingo Mad Angles 70g', sku: 'SNK-BIN-70', category: 'Snacks', buyingPrice: 10, sellingPrice: 20, stock: 0, supplier: 'ITC' },

  { name: 'Amul Milk 1L', sku: 'DRY-AMU-1L', category: 'Dairy', buyingPrice: 50, sellingPrice: 62, stock: 60, supplier: 'Amul' },
  { name: 'Amul Cheese Slices 200g', sku: 'DRY-AMU-CHS', category: 'Dairy', buyingPrice: 120, sellingPrice: 165, stock: 28, supplier: 'Amul' },
  { name: 'Britannia Butter 100g', sku: 'DRY-BRI-BUT', category: 'Dairy', buyingPrice: 45, sellingPrice: 60, stock: 50, supplier: 'Britannia' },

  { name: 'Brown Bread', sku: 'BKY-BRD-BRN', category: 'Bakery', buyingPrice: 30, sellingPrice: 45, stock: 22, supplier: 'Modern Foods' },
  { name: 'Chocolate Croissant', sku: 'BKY-CRO-CHO', category: 'Bakery', buyingPrice: 35, sellingPrice: 60, stock: 18, supplier: 'Local Bakery' },

  { name: 'Dove Soap 100g', sku: 'PER-DOV-100', category: 'Personal Care', buyingPrice: 38, sellingPrice: 55, stock: 75, supplier: 'HUL' },
  { name: 'Head & Shoulders 340ml', sku: 'PER-HNS-340', category: 'Personal Care', buyingPrice: 220, sellingPrice: 295, stock: 30, supplier: 'P&G' },
  { name: 'Colgate Toothpaste 200g', sku: 'PER-COL-200', category: 'Personal Care', buyingPrice: 90, sellingPrice: 125, stock: 45, supplier: 'Colgate' },

  { name: 'Surf Excel 1kg', sku: 'HSE-SUR-1KG', category: 'Household', buyingPrice: 160, sellingPrice: 220, stock: 40, supplier: 'HUL' },
  { name: 'Vim Dishwash Bar 200g', sku: 'HSE-VIM-200', category: 'Household', buyingPrice: 15, sellingPrice: 22, stock: 110, supplier: 'HUL' },
  { name: 'Harpic Toilet Cleaner 1L', sku: 'HSE-HRP-1L', category: 'Household', buyingPrice: 130, sellingPrice: 180, stock: 25, supplier: 'Reckitt' },

  { name: 'Classmate Notebook 200pg', sku: 'STA-CLA-200', category: 'Stationery', buyingPrice: 45, sellingPrice: 70, stock: 80, supplier: 'ITC' },
  { name: 'Reynolds Pen Pack of 5', sku: 'STA-REY-5', category: 'Stationery', buyingPrice: 35, sellingPrice: 60, stock: 60, supplier: 'Reynolds' },
];

const customerSeed = [
  { name: 'Rahul Sharma', phone: '9876543210', email: 'rahul@example.com', address: '12 MG Road, Pune' },
  { name: 'Priya Patel', phone: '9123456780', email: 'priya@example.com', address: '45 Brigade Road, Bangalore' },
  { name: 'Arjun Mehta', phone: '9988776655', email: 'arjun@example.com', address: '7 Park Street, Kolkata' },
  { name: 'Sneha Iyer', phone: '9000011223', email: 'sneha@example.com', address: '23 Anna Salai, Chennai' },
  { name: 'Vikram Singh', phone: '9444455566', email: 'vikram@example.com', address: '88 CP, New Delhi' },
  { name: 'Anita Desai', phone: '9333322211', email: 'anita@example.com', address: '5 Marine Drive, Mumbai' },
];

const seed = async () => {
  await connectDB();
  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Product.deleteMany(),
    Customer.deleteMany(),
    Sale.deleteMany(),
    InventoryLog.deleteMany(),
  ]);

  console.log('Creating users...');
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@retail.com',
    password: 'admin123',
    role: 'admin',
  });
  await User.create({
    name: 'Staff User',
    email: 'staff@retail.com',
    password: 'staff123',
    role: 'staff',
  });

  console.log('Creating categories...');
  await Category.insertMany(categories);

  console.log('Creating products...');
  const products = await Product.insertMany(productSeed);

  console.log('Creating customers...');
  const customers = await Customer.insertMany(customerSeed);

  console.log('Creating sample sales...');
  const paymentMethods = ['cash', 'card', 'upi'];
  const now = new Date();

  for (let i = 0; i < 40; i++) {
    const daysAgo = Math.floor(Math.random() * 45);
    const createdAt = new Date(now);
    createdAt.setDate(now.getDate() - daysAgo);
    createdAt.setHours(Math.floor(Math.random() * 12) + 9, Math.floor(Math.random() * 60));

    const itemCount = 1 + Math.floor(Math.random() * 4);
    const items = [];
    let subtotal = 0;
    const usedIdx = new Set();

    for (let j = 0; j < itemCount; j++) {
      let idx;
      do { idx = Math.floor(Math.random() * products.length); } while (usedIdx.has(idx));
      usedIdx.add(idx);
      const p = products[idx];
      const qty = 1 + Math.floor(Math.random() * 3);
      const lineTotal = p.sellingPrice * qty;
      subtotal += lineTotal;
      items.push({
        product: p._id,
        name: p.name,
        sku: p.sku,
        quantity: qty,
        unitPrice: p.sellingPrice,
        total: lineTotal,
      });
    }

    const discount = Math.random() > 0.7 ? Math.round(subtotal * 0.05) : 0;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal - discount + tax;
    const customer = Math.random() > 0.3
      ? customers[Math.floor(Math.random() * customers.length)]
      : null;

    await Sale.create({
      invoiceNo: generateInvoiceNo() + '-' + i,
      customer: customer?._id,
      customerName: customer?.name || 'Walk-in Customer',
      items,
      subtotal,
      discount,
      tax,
      total,
      paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      status: 'completed',
      soldBy: admin._id,
      createdAt,
    });

    if (customer) {
      await Customer.findByIdAndUpdate(customer._id, {
        $inc: { totalSpent: total, totalOrders: 1, loyaltyPoints: Math.floor(total / 100) },
      });
    }
  }

  console.log('\nSeed complete.');
  console.log('Admin: admin@retail.com / admin123');
  console.log('Staff: staff@retail.com / staff123');
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
