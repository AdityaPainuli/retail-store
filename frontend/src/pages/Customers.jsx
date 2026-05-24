import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Users, Phone, Mail, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { currency } from '../utils/format';
import { useAuth } from '../context/AuthContext';

const blank = { name: '', phone: '', email: '', address: '' };

export default function Customers() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, edit: null });
  const [form, setForm] = useState(blank);
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/customers', { params: { search, limit: 100 } });
    setItems(data.items);
    setLoading(false);
  };

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [search]);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.edit) {
        await api.put(`/customers/${modal.edit}`, form);
        toast.success('Customer updated');
      } else {
        await api.post('/customers', form);
        toast.success('Customer added');
      }
      setModal({ open: false, edit: null });
      setForm(blank);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const doDelete = async () => {
    try {
      await api.delete(`/customers/${deleteId}`);
      toast.success('Customer deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${items.length} customers in your database`}
        actions={
          <button onClick={() => { setForm(blank); setModal({ open: true, edit: null }); }} className="btn-primary">
            <Plus className="w-4 h-4" /> Add customer
          </button>
        }
      />

      <div className="card mb-5 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input className="input pl-9" placeholder="Search by name, phone or email..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? <Loader /> : items.length === 0 ? (
        <div className="card"><EmptyState icon={Users} title="No customers yet" description="Add your first customer to track their purchases." /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(c => (
            <div key={c._id} className="card p-5 hover:shadow-card transition-shadow group">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold">
                  {c.name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/customers/${c._id}`} className="font-semibold text-slate-900 dark:text-white hover:text-brand-600 truncate block">
                    {c.name}
                  </Link>
                  <div className="text-xs text-slate-500">{c.loyaltyPoints} loyalty pts</div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex">
                  <button onClick={() => { setForm({ name: c.name, phone: c.phone, email: c.email, address: c.address }); setModal({ open: true, edit: c._id }); }}
                    className="btn-ghost p-1.5">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {isAdmin && (
                    <button onClick={() => setDeleteId(c._id)} className="btn-ghost p-1.5 text-rose-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                {c.phone && <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" />{c.phone}</div>}
                {c.email && <div className="flex items-center gap-2 truncate"><Mail className="w-3.5 h-3.5 shrink-0" />{c.email}</div>}
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500">Orders</div>
                  <div className="font-semibold">{c.totalOrders || 0}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Spent</div>
                  <div className="font-semibold">{currency(c.totalSpent || 0)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, edit: null })}
        title={modal.edit ? 'Edit customer' : 'Add customer'}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModal({ open: false, edit: null })}>Cancel</button>
            <button className="btn-primary" onClick={onSubmit}>{modal.edit ? 'Save changes' : 'Add customer'}</button>
          </>
        }
      >
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="label">Name</label>
            <input required className="input" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Address</label>
            <textarea rows="2" className="input" value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={doDelete}
        title="Delete customer?"
        message="This will remove the customer from your database."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
