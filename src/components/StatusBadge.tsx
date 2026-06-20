import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  type?: 'equipment' | 'gas' | 'check';
  size?: 'sm' | 'md';
}

const equipmentStatusMap: Record<string, { className: string; text: string }> = {
  normal: { className: 'bg-green-100 text-green-700', text: '正常' },
  warning: { className: 'bg-orange-100 text-orange-700', text: '临期' },
  expired: { className: 'bg-fire-100 text-fire-700', text: '过期' },
};

const gasStatusMap: Record<string, { className: string; text: string }> = {
  normal: { className: 'bg-green-100 text-green-700', text: '正常' },
  pending: { className: 'bg-orange-100 text-orange-700', text: '待检测' },
  repair: { className: 'bg-fire-100 text-fire-700', text: '需维修' },
};

const checkStatusMap: Record<string, { className: string; text: string }> = {
  pass: { className: 'bg-green-100 text-green-700', text: '合格' },
  maintenance: { className: 'bg-yellow-100 text-yellow-700', text: '需维护' },
  replaced: { className: 'bg-safety-100 text-safety-700', text: '已更换' },
};

const sizeClasses = {
  sm: 'px-2.5 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export default function StatusBadge({
  status,
  type = 'equipment',
  size = 'sm',
}: StatusBadgeProps) {
  const statusMap =
    type === 'equipment'
      ? equipmentStatusMap
      : type === 'gas'
      ? gasStatusMap
      : checkStatusMap;

  const config = statusMap[status] || {
    className: 'bg-slate-100 text-slate-700',
    text: status,
  };

  return (
    <span
      className={cn(
        'badge-base',
        config.className,
        sizeClasses[size]
      )}
    >
      {config.text}
    </span>
  );
}
