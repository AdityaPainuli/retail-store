import { useEffect, useState } from 'react';
import { Plus, Tag, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { dateTime } from '../utils/format';

export default function Settings() {
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [newCat, setNewCat] = useState({ open: false, name: '', description: '' });
  const [deleteCat, setDeleteCat] = useState(null);

  const load = async () => {
    const [c, u] = await Promise.all([
      api.get('/categories'),
      api.get('/auth/users'),
    ]);
    setCategories(c.data);
    setUsers(u.data);
  };
  useEffect(() => { load(); }, []);

  const addCategory = async () => {
    if (!newCat.name.trim()) { toast.error('Name required'); return; }
    try {
      await api.post('/categories', newCat);
      setNewCat({ open: false, name: '', description: '' });
      toast.success('Category added');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const doDeleteCat = async () => {
    try {
      await api.delete(`/categories/${deleteCat}`);
      toast.success('Category deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage categories and team members" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-brand-600" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Categories</h3>
            </div>
            <button onClick={() => setNewCat({ open: true, name: '', description: '' })} className="btn-secondary">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {categories.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">No categories yet</div>
            ) : categories.map(c => (
              <div key={c._id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <div>
                  <div className="font-medium text-slate-900 dark:text-white">{c.name}</div>
                  {c.description && <div className="text-xs text-slate-500">{c.description}</div>}
                </div>
                <button onClick={() => setDeleteCat(c._id)} className="btn-ghost p-1.5 text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Team members</h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map(u => (
              <div key={u._id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold text-sm">
                    {u.name[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.email} · joined {dateTime(u.createdAt)}</div>
                  </div>
                </div>
                <Badge variant={u.role === 'admin' ? 'brand' : 'neutral'}>{u.role}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={newCat.open}
        onClose={() => setNewCat({ open: false, name: '', description: '' })}
        title="Add category"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setNewCat({ open: false, name: '', description: '' })}>Cancel</button>
            <button className="btn-primary" onClick={addCategory}>Add category</button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="label">Name</label>
            <input autoFocus className="input" value={newCat.name}
              onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <input className="input" value={newCat.description}
              onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteCat}
        onClose={() => setDeleteCat(null)}
        onConfirm={doDeleteCat}
        title="Delete category?"
        message="This will remove the category. Existing products keep their category name."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
