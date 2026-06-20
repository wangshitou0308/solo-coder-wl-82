import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  color?: 'red' | 'blue' | 'green' | 'orange' | 'default';
  trend?: { value: number; label: string };
  suffix?: string;
}

const colorClasses = {
  red: {
    bg: 'bg-fire-50',
    text: 'text-fire-600',
    icon: 'text-fire-600',
  },
  blue: {
    bg: 'bg-safety-50',
    text: 'text-safety-600',
    icon: 'text-safety-600',
  },
  green: {
    bg: 'bg-green-50',
    text: 'text-green-600',
    icon: 'text-green-600',
  },
  orange: {
    bg: 'bg-orange-50',
    text: 'text-orange-600',
    icon: 'text-orange-600',
  },
  default: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    icon: 'text-slate-600',
  },
};

export default function StatCard({
  title,
  value,
  icon,
  color = 'default',
  trend,
  suffix,
}: StatCardProps) {
  const colors = colorClasses[color];
  const isPositive = trend && trend.value >= 0;

  return (
    <div
      className={cn(
        'card-base p-5 flex items-center gap-4 animate-fade-in-up'
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center w-14 h-14 rounded-full shrink-0',
          colors.bg,
          colors.icon
        )}
      >
        {icon}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-500 mb-1">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className={cn('text-2xl font-bold', colors.text)}>
            {value}
          </span>
          {suffix && (
            <span className={cn('text-sm font-medium', colors.text)}>
              {suffix}
            </span>
          )}
        </div>

        {trend && (
          <div
            className={cn(
              'flex items-center gap-1 mt-1.5 text-xs',
              isPositive ? 'text-green-600' : 'text-fire-600'
            )}
          >
            {isPositive ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            <span className="font-medium">
              {Math.abs(trend.value)}%
            </span>
            <span className="text-slate-400">{trend.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
