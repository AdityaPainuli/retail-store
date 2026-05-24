import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Award, ShoppingBag, IndianRupee } from 'lucide-react';
import api from '../services/api';
import Loader from '../components/Loader';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import { currency, dateTime } from '../utils/format';

export default function CustomerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/customers/${id}`).then(({ data }) => setData(data));
  }, [id]);

  if (!data) return <Loader />;
  const { customer, history } = data;

  return (
    <div>
      <Link to="/customers" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to customers
      </Link>

      <div className="card p-6 mb-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-2xl font-bold">
            {customer.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{customer.name}</h1>
            <div className="text-sm text-slate-500 mt-1">Customer since {dateTime(customer.createdAt)}</div>
            <div className="grid sm:grid-cols-3 gap-3 mt-4 text-sm text-slate-600 dark:text-slate-400">
              {customer.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4" />{customer.phone}</div>}
              {customer.email && <div className="flex items-center gap-2 truncate"><Mail className="w-4 h-4" />{customer.email}</div>}
              {customer.address && <div className="flex items-center gap-2 truncate"><MapPin className="w-4 h-4" />{customer.address}</div>}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <StatCard label="Total spent" value={currency(customer.totalSpent)} icon={IndianRupee} tint="brand" />
        <StatCard label="Total orders" value={customer.totalOrders} icon={ShoppingBag} tint="emerald" />
        <StatCard label="Loyalty points" value={customer.loyaltyPoints} icon={Award} tint="amber" />
      </div>

      <div className="card overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold text-slate-900 dark:text-white">Purchase history</h3>
        </div>
        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No purchases yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Invoice</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Payment</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map(o => (
                  <tr key={o._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="table-td">
                      <Link to={`/orders/${o._id}`} className="font-medium text-brand-600 hover:underline">
                        {o.invoiceNo}
                      </Link>
                    </td>
                    <td className="table-td text-slate-500">{dateTime(o.createdAt)}</td>
                    <td className="table-td">{o.items.length}</td>
                    <td className="table-td capitalize">{o.paymentMethod}</td>
                    <td className="table-td"><Badge variant={o.status === 'completed' ? 'success' : 'neutral'}>{o.status}</Badge></td>
                    <td className="table-td text-right font-semibold">{currency(o.total)}</td>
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
