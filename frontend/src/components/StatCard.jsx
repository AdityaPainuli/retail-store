import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const TINTS = {
  brand:   'text-brand-600 bg-brand-50 dark:bg-brand-500/10',
  emerald: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10',
  amber:   'text-amber-600 bg-amber-50 dark:bg-amber-500/10',
  slate:   'text-slate-600 bg-slate-100 dark:bg-slate-800',
  rose:    'text-rose-600 bg-rose-50 dark:bg-rose-500/10',
  blue:    'text-blue-600 bg-blue-50 dark:bg-blue-500/10',
};

export default function StatCard({ label, value, icon: Icon, change, tint = 'brand', subtext }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 hover:shadow-card transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">{label}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 truncate">
            {value}
          </div>
          {change !== undefined && change !== null && (
            <div className={`inline-flex items-center gap-1 mt-2 text-xs font-medium
                            ${change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(change)}% vs last month
            </div>
          )}
          {subtext && (
            <div className="text-xs text-slate-500 mt-2">{subtext}</div>
          )}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${TINTS[tint]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
