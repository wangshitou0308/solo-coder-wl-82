import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyProps {
  text?: string;
  className?: string;
  icon?: React.ReactNode;
}

export default function Empty({
  text = '暂无数据',
  className,
  icon,
}: EmptyProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-8 text-slate-400',
        className,
      )}
    >
      <div className="mb-3 rounded-full bg-slate-100 p-4">
        {icon || <Inbox className="h-8 w-8" strokeWidth={1.5} />}
      </div>
      <p className="text-sm">{text}</p>
    </div>
  );
}
