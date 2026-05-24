import { useEffect, useState } from 'react';
import { Download, IndianRupee, ShoppingBag, Calculator, Package } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line,
} from 'recharts';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import Badge from '../components/Badge';
import { currency, date as fmtDate, dateTime } from '../utils/format';

const todayIso = () => new Date().toISOString().slice(0, 10);
const daysAgoIso = (d) => {
  const x = new Date();
  x.setDate(x.getDate() - d);
  return x.toISOString().slice(0, 10);
};

export default function Reports() {
  const [tab, setTab] = useState('sales');
  const [from, setFrom] = useState(daysAgoIso(30));
  const [to, setTo] = useState(todayIso());
  const [sales, setSales] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [inv, setInv] = useState(null);

  useEffect(() => {
    api.get('/reports/sales', { params: { from, to } }).then(({ data }) => setSales(data));
    api.get('/reports/monthly-revenue?months=6').then(({ data }) => setMonthly(data));
    api.get('/reports/inventory').then(({ data }) => setInv(data));
  }, [from, to]);

  const exportSalesCSV = () => {
    if (!sales?.sales?.length) return;
    const rows = [
      ['Invoice', 'Date', 'Customer', 'Items', 'Payment', 'Subtotal', 'Discount', 'Tax', 'Total'],
      ...sales.sales.map(s => [
        s.invoiceNo, fmtDate(s.createdAt), s.customerName,
        s.items.length, s.paymentMethod, s.subtotal, s.discount, s.tax, s.total,
      ]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `sales-report-${from}-to-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportInventoryCSV = () => {
    if (!inv?.products?.length) return;
    const rows = [
      ['Name', 'SKU', 'Category', 'Stock', 'Buying Price', 'Selling Price', 'Stock Value'],
      ...inv.products.map(p => [
        p.name, p.sku, p.category, p.stock, p.buyingPrice, p.sellingPrice, p.stock * p.buyingPrice,
      ]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `inventory-report-${todayIso()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Insights to grow your business" />

      <div className="card mb-5 p-2 flex flex-wrap gap-1">
        {[
          { id: 'sales', label: 'Sales report' },
          { id: 'revenue', label: 'Monthly revenue' },
          { id: 'inventory', label: 'Inventory report' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                        ${tab === t.id
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'sales' && (
        <>
          <div className="card mb-5 p-4 flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 min-w-[140px]">
              <label className="label">From</label>
              <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="label">To</label>
              <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <button onClick={exportSalesCSV} className="btn-secondary"><Download className="w-4 h-4" /> Export CSV</button>
          </div>

          {!sales ? <Loader /> : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                <StatCard label="Total revenue" value={currency(sales.summary.totalRevenue)} icon={IndianRupee} tint="brand" />
                <StatCard label="Total orders" value={sales.summary.totalOrders} icon={ShoppingBag} tint="emerald" />
                <StatCard label="Average order" value={currency(sales.summary.avgOrder)} icon={Calculator} tint="amber" />
              </div>

              <div className="card overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Sales in selected range</h3>
                </div>
                {sales.sales.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">No sales found in this range</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className="table-th">Invoice</th>
                          <th className="table-th">Date</th>
                          <th className="table-th">Customer</th>
                          <th className="table-th">Payment</th>
                          <th className="table-th text-right">Items</th>
                          <th className="table-th text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {sales.sales.slice(0, 100).map(s => (
                          <tr key={s._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="table-td font-medium">{s.invoiceNo}</td>
                            <td className="table-td text-slate-500 whitespace-nowrap">{dateTime(s.createdAt)}</td>
                            <td className="table-td">{s.customerName}</td>
                            <td className="table-td capitalize">{s.paymentMethod}</td>
                            <td className="table-td text-right">{s.items.length}</td>
                            <td className="table-td text-right font-semibold">{currency(s.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {tab === 'revenue' && (
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Monthly revenue</h3>
          <p className="text-xs text-slate-500 mb-5">Revenue trend over the last 6 months</p>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={monthly} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
              <XAxis dataKey="label" stroke="currentColor" className="text-slate-500" />
              <YAxis stroke="currentColor" className="text-slate-500" />
              <Tooltip
                contentStyle={{ background: 'rgb(15 23 42)', border: 'none', borderRadius: 8, fontSize: 12 }}
                formatter={(v) => currency(v)}
              />
              <Bar dataKey="revenue" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-6">
            <h4 className="font-medium text-sm text-slate-700 dark:text-slate-300 mb-3">Order volume</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis dataKey="label" stroke="currentColor" className="text-slate-500" />
                <YAxis stroke="currentColor" className="text-slate-500" />
                <Tooltip contentStyle={{ background: 'rgb(15 23 42)', border: 'none', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'inventory' && (!inv ? <Loader /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <StatCard label="Total products" value={inv.summary.totalProducts} icon={Package} tint="brand" />
            <StatCard label="Stock value (cost)" value={currency(inv.summary.totalStockValue)} icon={IndianRupee} tint="emerald" />
            <StatCard label="Stock value (retail)" value={currency(inv.summary.totalRetailValue)} icon={IndianRupee} tint="amber" />
            <StatCard label="Low / Out of stock" value={`${inv.summary.lowStock} / ${inv.summary.outOfStock}`} icon={Package} tint="rose" />
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-white">Inventory snapshot</h3>
              <button onClick={exportInventoryCSV} className="btn-secondary">
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-th">Product</th>
                    <th className="table-th">SKU</th>
                    <th className="table-th">Category</th>
                    <th className="table-th text-right">Stock</th>
                    <th className="table-th text-right">Stock value</th>
                    <th className="table-th">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {inv.products.map(p => (
                    <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="table-td font-medium">{p.name}</td>
                      <td className="table-td font-mono text-xs">{p.sku}</td>
                      <td className="table-td"><Badge>{p.category}</Badge></td>
                      <td className="table-td text-right font-semibold">{p.stock}</td>
                      <td className="table-td text-right">{currency(p.stock * p.buyingPrice)}</td>
                      <td className="table-td">
                        {p.stock <= 0
                          ? <Badge variant="danger">Out</Badge>
                          : p.stock <= p.lowStockThreshold
                            ? <Badge variant="warning">Low</Badge>
                            : <Badge variant="success">OK</Badge>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ))}
    </div>
  );
}
