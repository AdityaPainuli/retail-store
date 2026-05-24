import { useEffect, useState } from 'react';
import {
  Plus, Search, Package, Edit2, Trash2, AlertTriangle, XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { currency } from '../utils/format';
import { useAuth } from '../context/AuthContext';

const blank = {
  name: '', sku: '', category: 'General', supplier: '',
  buyingPrice: 0, sellingPrice: 0, stock: 0, lowStockThreshold: 5,
  description: '', image: '',
};

export default function Products() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState({ open: false, edit: null });
  const [form, setForm] = useState(blank);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    const params = { search, category, status, limit: 100 };
    const { data } = await api.get('/products', { params });
    setProducts(data.items);
    setLoading(false);
  };

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data));
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [search, category, status]);

  const openCreate = () => { setForm(blank); setModal({ open: true, edit: null }); };
  const openEdit = (p) => {
    setForm({ ...p });
    setModal({ open: true, edit: p._id });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        buyingPrice: Number(form.buyingPrice),
        sellingPrice: Number(form.sellingPrice),
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
      };
      if (modal.edit) {
        await api.put(`/products/${modal.edit}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setModal({ open: false, edit: null });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const doDelete = async () => {
    try {
      await api.delete(`/products/${deleteId}`);
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const statusFor = (p) => {
    if (p.stock <= 0) return <Badge variant="danger"><XCircle className="w-3 h-3" /> Out of stock</Badge>;
    if (p.stock <= p.lowStockThreshold) return <Badge variant="warning"><AlertTriangle className="w-3 h-3" /> Low stock</Badge>;
    return <Badge variant="success">In stock</Badge>;
  };

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle={`${products.length} products in catalog`}
        actions={isAdmin && (
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" /> Add product
          </button>
        )}
      />

      <div className="card mb-5 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input sm:w-44" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>
          <select className="input sm:w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? <Loader /> : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            description="Try adjusting your search or add your first product."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Product</th>
                  <th className="table-th">SKU</th>
                  <th className="table-th">Category</th>
                  <th className="table-th text-right">Price</th>
                  <th className="table-th text-right">Stock</th>
                  <th className="table-th">Status</th>
                  {isAdmin && <th className="table-th text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {products.map(p => (
                  <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="table-td">
                      <div className="font-medium text-slate-900 dark:text-white">{p.name}</div>
                      {p.supplier && <div className="text-xs text-slate-500">{p.supplier}</div>}
                    </td>
                    <td className="table-td font-mono text-xs">{p.sku}</td>
                    <td className="table-td">
                      <Badge variant="neutral">{p.category}</Badge>
                    </td>
                    <td className="table-td text-right">
                      <div className="font-medium">{currency(p.sellingPrice)}</div>
                      <div className="text-xs text-slate-500">cost {currency(p.buyingPrice)}</div>
                    </td>
                    <td className="table-td text-right font-semibold">{p.stock}</td>
                    <td className="table-td">{statusFor(p)}</td>
                    {isAdmin && (
                      <td className="table-td text-right whitespace-nowrap">
                        <button onClick={() => openEdit(p)} className="btn-ghost p-1.5">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(p._id)} className="btn-ghost p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, edit: null })}
        title={modal.edit ? 'Edit product' : 'Add product'}
        size="lg"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModal({ open: false, edit: null })}>Cancel</button>
            <button className="btn-primary" disabled={submitting} onClick={onSubmit}>
              {submitting ? 'Saving...' : (modal.edit ? 'Save changes' : 'Create product')}
            </button>
          </>
        }
      >
        <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Product name</label>
            <input required className="input" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">SKU</label>
            <input required className="input font-mono" value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })} />
          </div>
          <div>
            <label className="label">Category</label>
            <input className="input" list="cats" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <datalist id="cats">
              {categories.map(c => <option key={c._id} value={c.name} />)}
            </datalist>
          </div>
          <div>
            <label className="label">Buying price</label>
            <input type="number" min="0" step="0.01" required className="input"
              value={form.buyingPrice} onChange={(e) => setForm({ ...form, buyingPrice: e.target.value })} />
          </div>
          <div>
            <label className="label">Selling price</label>
            <input type="number" min="0" step="0.01" required className="input"
              value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} />
          </div>
          <div>
            <label className="label">Stock quantity</label>
            <input type="number" min="0" required className="input"
              value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>
          <div>
            <label className="label">Low stock threshold</label>
            <input type="number" min="0" className="input"
              value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Supplier</label>
            <input className="input" value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Image URL (optional)</label>
            <input className="input" placeholder="https://..."
              value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <textarea rows="2" className="input" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={doDelete}
        title="Delete product?"
        message="This will permanently remove the product. This action cannot be undone."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
