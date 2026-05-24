import { useEffect, useState, useMemo } from 'react';
import {
  Search, Plus, Minus, Trash2, ShoppingCart, X, Printer, Check, User,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import { currency, dateTime } from '../utils/format';

export default function Billing() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [taxPct, setTaxPct] = useState(5);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customer, setCustomer] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/products?limit=500').then(({ data }) =>
      setProducts(data.items.filter(p => p.stock > 0))
    );
    api.get('/customers?limit=500').then(({ data }) => setCustomers(data.items));
  }, []);

  const filtered = useMemo(() => {
    if (!search) return products.slice(0, 30);
    const s = search.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s)
    ).slice(0, 40);
  }, [search, products]);

  const addToCart = (p) => {
    const existing = cart.find(c => c.product === p._id);
    if (existing) {
      if (existing.quantity >= p.stock) {
        toast.error('No more stock available');
        return;
      }
      setCart(cart.map(c => c.product === p._id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, {
        product: p._id, name: p.name, sku: p.sku,
        unitPrice: p.sellingPrice, quantity: 1, stock: p.stock,
      }]);
    }
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(c => {
      if (c.product !== id) return c;
      const next = c.quantity + delta;
      if (next < 1) return c;
      if (next > c.stock) { toast.error('Stock limit reached'); return c; }
      return { ...c, quantity: next };
    }));
  };

  const removeItem = (id) => setCart(cart.filter(c => c.product !== id));

  const subtotal = cart.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
  const taxAmount = Math.round((subtotal - Number(discount)) * taxPct / 100 * 100) / 100;
  const total = Math.max(0, subtotal - Number(discount) + taxAmount);

  const checkout = async () => {
    if (!cart.length) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/sales', {
        items: cart.map(c => ({ product: c.product, quantity: c.quantity })),
        customer: customer?._id,
        customerName: customer?.name,
        discount: Number(discount),
        tax: taxAmount,
        paymentMethod,
      });
      setInvoice(data);
      setCart([]); setDiscount(0); setCustomer(null);
      // refresh stock
      const { data: ps } = await api.get('/products?limit=500');
      setProducts(ps.items.filter(p => p.stock > 0));
      toast.success('Sale completed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Billing / POS"
        subtitle="Quick checkout for in-store sales"
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Product picker */}
        <div className="lg:col-span-3 card p-5">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Search products by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No products found" description="Try a different search term." />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              {filtered.map(p => (
                <motion.button
                  key={p._id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => addToCart(p)}
                  className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800
                             hover:border-brand-400 dark:hover:border-brand-500
                             hover:bg-brand-50/30 dark:hover:bg-brand-500/5
                             transition-all"
                >
                  <div className="text-xs text-slate-500 font-mono mb-1">{p.sku}</div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white line-clamp-2 mb-2 min-h-[2.5rem]">
                    {p.name}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-brand-600">{currency(p.sellingPrice)}</span>
                    <Badge variant={p.stock <= p.lowStockThreshold ? 'warning' : 'neutral'}>
                      {p.stock} left
                    </Badge>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Cart */}
        <div className="lg:col-span-2 card flex flex-col max-h-[80vh]">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-brand-600" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Cart</h3>
              <Badge variant="brand">{cart.length} items</Badge>
            </div>
            {cart.length > 0 && (
              <button onClick={() => setCart([])} className="text-xs text-slate-500 hover:text-rose-600">
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {cart.length === 0 ? (
              <EmptyState icon={ShoppingCart} title="Cart is empty" description="Add products to begin a sale." />
            ) : (
              <AnimatePresence>
                {cart.map(c => (
                  <motion.div
                    key={c.product}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{c.name}</div>
                      <div className="text-xs text-slate-500">{currency(c.unitPrice)} ea</div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
                      <button onClick={() => updateQty(c.product, -1)} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{c.quantity}</span>
                      <button onClick={() => updateQty(c.product, 1)} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-sm font-semibold w-16 text-right">{currency(c.unitPrice * c.quantity)}</div>
                    <button onClick={() => removeItem(c.product)} className="p-1 text-slate-400 hover:text-rose-600">
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50 dark:bg-slate-900/50 rounded-b-2xl">
              <div>
                <label className="label flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Customer
                </label>
                <select className="input" value={customer?._id || ''}
                  onChange={(e) => setCustomer(customers.find(c => c._id === e.target.value) || null)}>
                  <option value="">Walk-in Customer</option>
                  {customers.map(c => <option key={c._id} value={c._id}>{c.name} · {c.phone}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Discount (₹)</label>
                  <input type="number" min="0" className="input" value={discount}
                    onChange={(e) => setDiscount(e.target.value)} />
                </div>
                <div>
                  <label className="label">Tax (%)</label>
                  <input type="number" min="0" className="input" value={taxPct}
                    onChange={(e) => setTaxPct(Number(e.target.value))} />
                </div>
              </div>
              <div>
                <label className="label">Payment method</label>
                <div className="grid grid-cols-3 gap-2">
                  {['cash', 'card', 'upi'].map(m => (
                    <button key={m} onClick={() => setPaymentMethod(m)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-colors
                                  ${paymentMethod === m
                                    ? 'bg-brand-600 text-white'
                                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span>{currency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Discount</span>
                  <span className="text-rose-600">-{currency(discount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Tax ({taxPct}%)</span>
                  <span>{currency(taxAmount)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span>Total</span>
                  <span className="text-brand-600">{currency(total)}</span>
                </div>
              </div>

              <button onClick={checkout} disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Processing...' : <><Check className="w-4 h-4" /> Complete sale</>}
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!invoice}
        onClose={() => setInvoice(null)}
        title="Sale completed"
        size="md"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setInvoice(null)}>Close</button>
            <button className="btn-primary" onClick={() => window.print()}>
              <Printer className="w-4 h-4" /> Print invoice
            </button>
          </>
        }
      >
        {invoice && (
          <div className="text-sm">
            <div className="flex items-center justify-center mb-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                <Check className="w-7 h-7 text-emerald-600" />
              </div>
            </div>
            <div className="text-center mb-5">
              <div className="text-lg font-semibold text-slate-900 dark:text-white">Payment successful</div>
              <div className="text-sm text-slate-500">Invoice {invoice.invoiceNo}</div>
            </div>
            <div className="space-y-2 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Customer</span><span>{invoice.customerName}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Date</span><span>{dateTime(invoice.createdAt)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 capitalize">
                <span>Payment</span><span>{invoice.paymentMethod}</span>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2 space-y-1">
                {invoice.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{it.name} × {it.quantity}</span>
                    <span>{currency(it.total)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-bold border-t border-slate-200 dark:border-slate-700 pt-2 text-base">
                <span>Total paid</span>
                <span className="text-brand-600">{currency(invoice.total)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
