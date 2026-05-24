import { Loader2 } from 'lucide-react';

export default function Loader({ fullScreen = false, size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className={`${sizes.lg} text-brand-600 animate-spin`} />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center py-10">
      <Loader2 className={`${sizes[size]} text-brand-600 animate-spin`} />
    </div>
  );
}
