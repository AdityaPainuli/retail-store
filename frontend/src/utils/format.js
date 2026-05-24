export const currency = (n, c = '₹') =>
  `${c}${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const number = (n) =>
  Number(n || 0).toLocaleString('en-IN');

export const date = (d, opts = {}) => {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', ...opts,
  });
};

export const dateTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

export const timeAgo = (d) => {
  if (!d) return '';
  const seconds = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  return date(d);
};
