import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Eye } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { currency, dateTime } from '../utils/format';

const STATUS_VARIANT = {
  pending: 'warning',
  completed: 'success',
  cancelled: 'neutral',
  returned: 'info',
};

export default function Orders() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/orders', { params: { status, limit: 100 } });
    setItems(data.items);
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status]);

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Track and manage all customer orders"
      />

      <div className="card mb-5 p-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'completed', 'pending', 'cancelled', 'returned'].map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors
                          ${status === s
                            ? 'bg-brand-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? <Loader /> : items.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No orders found" description="Sales will appear here once made." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Invoice</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Payment</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Date</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map(o => (
                  <tr key={o._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="table-td font-medium text-slate-900 dark:text-white">{o.invoiceNo}</td>
                    <td className="table-td">{o.customerName}</td>
                    <td className="table-td">{o.items.length}</td>
                    <td className="table-td capitalize">{o.paymentMethod}</td>
                    <td className="table-td">
                      <Badge variant={STATUS_VARIANT[o.status]}>{o.status}</Badge>
                    </td>
                    <td className="table-td text-slate-500 whitespace-nowrap">{dateTime(o.createdAt)}</td>
                    <td className="table-td text-right font-semibold">{currency(o.total)}</td>
                    <td className="table-td">
                      <Link to={`/orders/${o._id}`} className="btn-ghost p-1.5 inline-block">
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
