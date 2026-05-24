import { useEffect, useState } from 'react';
import {
  Boxes, AlertTriangle, ArrowDownCircle, ArrowUpCircle, RotateCcw, Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { dateTime } from '../utils/format';

const TYPE_META = {
  restock:    { label: 'Restock',    variant: 'success', icon: ArrowUpCircle },
  sale:       { label: 'Sale',       variant: 'info',    icon: ArrowDownCircle },
  adjustment: { label: 'Adjustment', variant: 'neutral', icon: RotateCcw },
  return:     { label: 'Return',     variant: 'warning', icon: RotateCcw },
};

export default function Inventory() {
  const [logs, setLogs] = useState([]);
  const [low, setLow] = useState([]);
  const [type, setType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [restock, setRestock] = useState({ open: false, product: null, qty: '', note: '' });

  const load = async () => {
    setLoading(true);
    const [logsRes, lowRes] = await Promise.all([
      api.get('/inventory/logs', { params: { type, limit: 100 } }),
      api.get('/inventory/low-stock'),
    ]);
    setLogs(logsRes.data.items);
    setLow(lowRes.data);
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [type]);

  const doRestock = async () => {
    const qty = Number(restock.qty);
    if (!qty) { toast.error('Enter a quantity'); return; }
    try {
      await api.post(`/products/${restock.product._id}/adjust-stock`, {
        quantity: qty,
        type: 'restock',
        note: restock.note,
      });
      toast.success('Stock updated');
      setRestock({ open: false, product: null, qty: '', note: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Track stock movements and restock products"
      />

      {low.length > 0 && (
        <div className="card p-5 mb-5 border-amber-200 dark:border-amber-500/20">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Low stock alerts</h3>
            <Badge variant="warning">{low.length}</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {low.map(p => (
              <div key={p._id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-medium text-sm text-slate-900 dark:text-white truncate">{p.name}</div>
                  <div className="text-xs text-slate-500">SKU {p.sku}</div>
                  <div className="text-xs text-amber-600 mt-1">
                    Only {p.stock} left (threshold {p.lowStockThreshold})
                  </div>
                </div>
                <button
                  onClick={() => setRestock({ open: true, product: p, qty: '', note: '' })}
                  className="btn-secondary text-xs whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" /> Restock
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold text-slate-900 dark:text-white">Stock movements</h3>
          <select className="input w-40" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="restock">Restock</option>
            <option value="sale">Sale</option>
            <option value="adjustment">Adjustment</option>
            <option value="return">Return</option>
          </select>
        </div>

        {loading ? <Loader /> : logs.length === 0 ? (
          <EmptyState icon={Boxes} title="No stock movements yet" description="Activity will appear here as you make sales and restock." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Date</th>
                  <th className="table-th">Type</th>
                  <th className="table-th">Product</th>
                  <th className="table-th text-right">Change</th>
                  <th className="table-th text-right">Before → After</th>
                  <th className="table-th">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map(l => {
                  const meta = TYPE_META[l.type] || TYPE_META.adjustment;
                  const Icon = meta.icon;
                  return (
                    <tr key={l._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="table-td text-slate-500 whitespace-nowrap">{dateTime(l.createdAt)}</td>
                      <td className="table-td">
                        <Badge variant={meta.variant}><Icon className="w-3 h-3" /> {meta.label}</Badge>
                      </td>
                      <td className="table-td">
                        <div className="font-medium text-slate-900 dark:text-white">{l.product?.name || '—'}</div>
                        <div className="text-xs text-slate-500 font-mono">{l.product?.sku}</div>
                      </td>
                      <td className={`table-td text-right font-semibold ${l.quantity >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {l.quantity > 0 ? '+' : ''}{l.quantity}
                      </td>
                      <td className="table-td text-right text-slate-500">
                        {l.previousStock} → {l.newStock}
                      </td>
                      <td className="table-td text-slate-500">{l.reference || l.note || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={restock.open}
        onClose={() => setRestock({ open: false, product: null, qty: '', note: '' })}
        title={`Restock ${restock.product?.name || ''}`}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setRestock({ open: false, product: null, qty: '', note: '' })}>Cancel</button>
            <button className="btn-primary" onClick={doRestock}>Update stock</button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="text-sm">
            Current stock: <span className="font-semibold">{restock.product?.stock}</span>
          </div>
          <div>
            <label className="label">Quantity to add</label>
            <input type="number" autoFocus className="input" value={restock.qty}
              onChange={(e) => setRestock({ ...restock, qty: e.target.value })} />
          </div>
          <div>
            <label className="label">Note (optional)</label>
            <input className="input" placeholder="e.g. Restock from supplier"
              value={restock.note} onChange={(e) => setRestock({ ...restock, note: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
