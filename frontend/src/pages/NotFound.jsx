import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
      <div className="text-center">
        <div className="text-7xl font-bold text-brand-600 mb-2">404</div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Page not found</h1>
        <p className="text-sm text-slate-500 mb-6">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary inline-flex"><Home className="w-4 h-4" /> Back to dashboard</Link>
      </div>
    </div>
  );
}
