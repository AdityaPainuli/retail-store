import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee, ShoppingBag, Users, Package, AlertTriangle, ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid,
} from 'recharts';
import api from '../services/api';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import { currency, number, timeAgo } from '../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      const [summary, trend, top, recent] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/sales-trend?days=14'),
        api.get('/dashboard/top-products?limit=5'),
        api.get('/dashboard/recent-orders?limit=6'),
      ]);
      setData({
        summary: summary.data,
        trend: trend.data,
        top: top.data,
        recent: recent.data,
      });
    })();
  }, []);

  if (!data) return <Loader />;
  const { summary, trend, top, recent } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Real-time overview of your store performance
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Revenue (this month)"
          value={currency(summary.revenueMonth)}
          icon={IndianRupee}
          change={summary.growth}
          tint="brand"
        />
        <StatCard
          label="Sales today"
          value={number(summary.salesToday)}
          subtext={currency(summary.revenueToday) + ' in revenue'}
          icon={ShoppingBag}
          tint="emerald"
        />
        <StatCard
          label="Products"
          value={number(summary.productCount)}
          subtext={`${summary.customerCount} customers`}
          icon={Package}
          tint="blue"
        />
        <StatCard
          label="Low stock alerts"
          value={number(summary.lowStockCount)}
          subtext="Need restocking soon"
          icon={AlertTriangle}
          tint={summary.lowStockCount > 0 ? 'rose' : 'slate'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Sales trend</h3>
              <p className="text-xs text-slate-500">Last 14 days</p>
            </div>
            <Badge variant="brand">{currency(summary.revenueTotal)} all-time</Badge>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trend} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="currentColor" className="text-slate-500" />
              <YAxis tick={{ fontSize: 11 }} stroke="currentColor" className="text-slate-500" />
              <Tooltip
                contentStyle={{ background: 'rgb(15 23 42)', border: 'none', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#cbd5e1' }}
                formatter={(v) => currency(v)}
              />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Top products</h3>
          <p className="text-xs text-slate-500 mb-5">Best sellers by units</p>
          {top.length === 0 ? (
            <div className="text-sm text-slate-500 text-center py-8">No sales yet</div>
          ) : (
            <div className="space-y-3">
              {top.map((p, i) => (
                <div key={p._id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center text-xs font-semibold">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.sku} · {p.unitsSold} sold</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {currency(p.revenue)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Recent orders</h3>
            <Link to="/orders" className="text-xs text-brand-600 hover:underline inline-flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto -mx-5">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Invoice</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Items</th>
                  <th className="table-th text-right">Amount</th>
                  <th className="table-th">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recent.map(o => (
                  <tr key={o._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="table-td font-medium text-slate-900 dark:text-white">{o.invoiceNo}</td>
                    <td className="table-td">{o.customerName}</td>
                    <td className="table-td">{o.items.length}</td>
                    <td className="table-td text-right font-medium">{currency(o.total)}</td>
                    <td className="table-td text-slate-500">{timeAgo(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Orders trend</h3>
          <p className="text-xs text-slate-500 mb-5">Volume over 14 days</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="currentColor" className="text-slate-500" />
              <YAxis tick={{ fontSize: 10 }} stroke="currentColor" className="text-slate-500" />
              <Tooltip
                contentStyle={{ background: 'rgb(15 23 42)', border: 'none', borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="orders" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
