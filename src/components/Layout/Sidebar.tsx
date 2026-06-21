import { useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldAlert,
  ClipboardCheck,
  Map,
  Flame,
  Users,
  ListTodo,
  FolderOpen,
  ClipboardList,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const menuItems = [
  { path: '/', label: '数据看板', icon: LayoutDashboard },
  { path: '/equipment', label: '消防器材', icon: ShieldAlert },
  { path: '/inspection', label: '检查任务', icon: ClipboardCheck },
  { path: '/gas', label: '燃气安全', icon: Flame },
  { path: '/escape', label: '逃生路线', icon: Map },
  { path: '/family', label: '家庭成员', icon: Users },
  { path: '/todo', label: '待办中心', icon: ListTodo },
  { path: '/archive', label: '安全档案', icon: FolderOpen },
  { path: '/workorder', label: '处置工单', icon: ClipboardList },
  { path: '/hazard', label: '危险源', icon: AlertTriangle },
  { path: '/resources', label: '安全资料', icon: BookOpen },
];

export default function Sidebar() {
  const location = useLocation();

  const currentDate = format(new Date(), 'yyyy年MM月dd日 EEEE', { locale: zhCN });

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-white shadow-[2px_0_8px_rgba(0,0,0,0.06)] flex flex-col z-50">
      <div className="px-5 py-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-fire-50 flex items-center justify-center">
          <Flame className="w-6 h-6 text-fire-600" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800 leading-tight">家庭消防安全管理</h1>
          <p className="text-xs text-slate-400 mt-0.5">Home Fire Safety</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    'sidebar-item',
                    isActive && 'sidebar-item-active'
                  )}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-5 py-4 border-t border-slate-100">
        <div className="text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-safety-500 animate-pulse"></div>
            <span className="text-slate-400">今日</span>
          </div>
          <p className="mt-1 font-medium text-slate-600">{currentDate}</p>
        </div>
      </div>
    </aside>
  );
}
