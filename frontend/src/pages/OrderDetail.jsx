import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, XCircle, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Loader from '../components/Loader';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import { currency, dateTime } from '../utils/format';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [action, setAction] = useState(null);

  const load = () => api.get(`/orders/${id}`).then(({ data }) => setOrder(data));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  if (!order) return <Loader />;

  const updateStatus = async (status) => {
    try {
      await api.put(`/sales/${id}/status`, { status });
      toast.success(`Order ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to orders
      </Link>

      <div className="card p-6 mb-5 print:shadow-none">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Invoice</div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{order.invoiceNo}</h1>
            <div className="text-sm text-slate-500 mt-1">{dateTime(order.createdAt)}</div>
          </div>
          <Badge variant={order.status === 'completed' ? 'success' : 'neutral'}>{order.status}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500 mb-2">Customer</div>
            <div className="font-semibold text-slate-900 dark:text-white">{order.customerName}</div>
            {order.customer?.phone && <div className="text-sm text-slate-500">{order.customer.phone}</div>}
            {order.customer?.email && <div className="text-sm text-slate-500">{order.customer.email}</div>}
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500 mb-2">Payment</div>
            <div className="font-semibold text-slate-900 dark:text-white capitalize">{order.paymentMethod}</div>
            {order.soldBy?.name && <div className="text-sm text-slate-500">Sold by {order.soldBy.name}</div>}
          </div>
        </div>

        <table className="w-full mb-6">
          <thead>
            <tr className="text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <th className="text-left pb-2">Item</th>
              <th className="text-right pb-2">Qty</th>
              <th className="text-right pb-2">Price</th>
              <th className="text-right pb-2">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {order.items.map((it, i) => (
              <tr key={i}>
                <td className="py-3">
                  <div className="font-medium text-slate-900 dark:text-white">{it.name}</div>
                  <div className="text-xs text-slate-500 font-mono">{it.sku}</div>
                </td>
                <td className="text-right">{it.quantity}</td>
                <td className="text-right">{currency(it.unitPrice)}</td>
                <td className="text-right font-medium">{currency(it.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{currency(order.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Discount</span><span className="text-rose-600">-{currency(order.discount)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Tax</span><span>{currency(order.tax)}</span></div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-slate-200 dark:border-slate-800">
            <span>Total</span><span className="text-brand-600">{currency(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 print:hidden">
        <button className="btn-secondary" onClick={() => window.print()}>
          <Printer className="w-4 h-4" /> Print
        </button>
        {order.status === 'completed' && (
          <>
            <button className="btn-secondary" onClick={() => setAction('returned')}>
              <RotateCcw className="w-4 h-4" /> Mark as returned
            </button>
            <button className="btn-danger" onClick={() => setAction('cancelled')}>
              <XCircle className="w-4 h-4" /> Cancel order
            </button>
          </>
        )}
      </div>

      <ConfirmDialog
        open={!!action}
        onClose={() => setAction(null)}
        onConfirm={() => updateStatus(action)}
        title={action === 'cancelled' ? 'Cancel this order?' : 'Mark as returned?'}
        message="This will restore the items to inventory."
        confirmLabel={action === 'cancelled' ? 'Yes, cancel' : 'Yes, return'}
        danger={action === 'cancelled'}
      />
    </div>
  );
}
