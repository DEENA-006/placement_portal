import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  trend?: string;
  color?: 'emerald' | 'amber' | 'blue' | 'purple' | 'rose';
  className?: string;
  action?: ReactNode;
}

const colorMap = {
  emerald: 'bg-emerald-100 text-emerald-600',
  amber: 'bg-amber-100 text-amber-600',
  blue: 'bg-blue-100 text-blue-600',
  purple: 'bg-purple-100 text-purple-600',
  rose: 'bg-rose-100 text-rose-600',
};

export function StatCard({ title, value, icon: Icon, color = 'emerald', className, action }: StatCardProps) {
  return (
    <div
      className={clsx(
        'bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-shadow duration-200 hover:shadow-md',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={clsx('p-3 rounded-xl', colorMap[color])}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
