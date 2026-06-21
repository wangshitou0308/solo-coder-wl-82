import { Outlet, useLocation } from 'react-router-dom';
import { ChevronRight, User } from 'lucide-react';
import Sidebar from './Sidebar';

const breadcrumbMap: Record<string, string> = {
  '/': '数据看板',
  '/equipment': '消防器材',
  '/inspection': '检查任务',
  '/escape': '逃生路线',
  '/gas': '燃气安全',
  '/family': '家庭成员',
  '/todo': '待办中心',
  '/archive': '安全档案',
  '/workorder': '处置工单',
  '/hazard': '危险源',
  '/resources': '安全资料',
};

export default function AppLayout() {
  const location = useLocation();

  const getBreadcrumbItems = () => {
    const items: { label: string; path: string }[] = [
      { label: '首页', path: '/' },
    ];

    const currentLabel = breadcrumbMap[location.pathname];
    if (currentLabel && location.pathname !== '/') {
      items.push({ label: currentLabel, path: location.pathname });
    }

    return items;
  };

  const breadcrumbItems = getBreadcrumbItems();

  return (
    <div className="min-h-screen">
      <Sidebar />

      <div className="ml-[240px] p-6 min-h-screen">
        <header className="bg-white rounded-xl shadow-card px-5 py-3 mb-6 flex items-center justify-between">
          <nav className="flex items-center gap-1 text-sm">
            {breadcrumbItems.map((item, index) => (
              <div key={item.path} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="w-4 h-4 text-slate-400" />}
                <span
                  className={
                    index === breadcrumbItems.length - 1
                      ? 'text-slate-800 font-medium'
                      : 'text-slate-500'
                  }
                >
                  {item.label}
                </span>
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
              <User className="w-5 h-5 text-slate-500" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-slate-700 leading-tight">管理员</p>
              <p className="text-xs text-slate-400">家庭安全员</p>
            </div>
          </div>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
