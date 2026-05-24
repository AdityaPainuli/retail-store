const STYLES = {
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  danger:  'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400',
  info:    'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  brand:   'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400',
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span className={`badge ${STYLES[variant]} ${className}`}>
      {children}
    </span>
  );
}
