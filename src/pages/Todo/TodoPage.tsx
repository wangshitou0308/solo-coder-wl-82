import { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ClipboardCheck,
  Flame,
  Users,
  Clock,
  CheckCircle2,
  Trash2,
  ListTodo,
  Settings2,
  CalendarClock,
  AlertTriangle,
  Bell,
} from 'lucide-react';
import type { TodoCategory, TodoPriority, TodoItem, ReminderRule, ReminderLevel } from '@/types';
import { useEquipmentStore } from '@/store/equipmentStore';
import { useGasStore } from '@/store/gasStore';
import { useEscapeStore } from '@/store/escapeStore';
import { useTodoStore } from '@/store/todoStore';
import { useFamilyMemberStore } from '@/store/familyMemberStore';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import Modal from '@/components/Modal';
import Empty from '@/components/Empty';
import { formatDate, daysFromNow, addDays } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

const categoryConfig: Record<TodoCategory, { label: string; icon: typeof ShieldAlert; color: string; bgColor: string }> = {
  equipment: { label: '器材到期', icon: ShieldAlert, color: 'text-fire-600', bgColor: 'bg-fire-50' },
  inspection: { label: '检查任务', icon: ClipboardCheck, color: 'text-safety-600', bgColor: 'bg-safety-50' },
  gas: { label: '燃气检测', icon: Flame, color: 'text-orange-600', bgColor: 'bg-orange-50' },
  drill: { label: '演练计划', icon: Users, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
};

const priorityConfig: Record<TodoPriority, { label: string; className: string }> = {
  urgent: { label: '紧急', className: 'bg-fire-100 text-fire-700' },
  high: { label: '高', className: 'bg-orange-100 text-orange-700' },
  medium: { label: '中', className: 'bg-yellow-100 text-yellow-700' },
  low: { label: '低', className: 'bg-blue-100 text-blue-700' },
};

const categoryTabs: { key: 'all' | TodoCategory; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'equipment', label: '器材到期' },
  { key: 'inspection', label: '检查任务' },
  { key: 'gas', label: '燃气检测' },
  { key: 'drill', label: '演练计划' },
];

const reminderLevelConfig: Record<ReminderLevel, { label: string; className: string }> = {
  urgent: { label: '紧急', className: 'bg-fire-100 text-fire-700' },
  warning: { label: '警告', className: 'bg-orange-100 text-orange-700' },
  info: { label: '提示', className: 'bg-safety-100 text-safety-700' },
};

function computePriority(daysLeft: number): TodoPriority {
  if (daysLeft < 0) return 'urgent';
  if (daysLeft <= 3) return 'high';
  if (daysLeft <= 7) return 'medium';
  return 'low';
}

export default function TodoPage() {
  const { equipments } = useEquipmentStore();
  const { gasValves } = useGasStore();
  const { drillRecords } = useEscapeStore();
  const { todoItems, addTodo, completeTodo, deleteTodo, reminderRules, updateReminderRule } = useTodoStore();
  const { members } = useFamilyMemberStore();

  const [activeCategory, setActiveCategory] = useState<'all' | TodoCategory>('all');
  const [activeView, setActiveView] = useState<'todos' | 'rules'>('todos');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<TodoItem | null>(null);

  const completedAutoIds = useMemo(() => {
    return new Set(
      todoItems.filter((t) => t.id.startsWith('auto-') && t.completed).map((t) => t.id)
    );
  }, [todoItems]);

  const autoEquipmentTodos = useMemo(() => {
    return equipments
      .filter((eq) => daysFromNow(eq.expireDate) <= 30)
      .map((eq) => {
        const days = daysFromNow(eq.expireDate);
        const autoId = `auto-eq-${eq.id}`;
        return {
          id: autoId,
          category: 'equipment' as TodoCategory,
          title: `${eq.name} 即将到期`,
          description: `位于${eq.location}的${eq.name}有效期至${formatDate(eq.expireDate)}，${days < 0 ? `已过期${-days}天` : `还剩${days}天`}`,
          dueDate: eq.expireDate,
          priority: computePriority(days),
          relatedId: eq.id,
          completed: completedAutoIds.has(autoId),
          completedAt: '',
          remindDays: 30,
          responsibleId: '',
          responsibleName: '',
          createdAt: eq.createdAt,
        };
      });
  }, [equipments, completedAutoIds]);

  const autoInspectionTodos = useMemo(() => {
    return equipments
      .map((eq) => {
        const nextCheckDate = addDays(eq.lastCheckDate, eq.checkCycleDays);
        const days = daysFromNow(nextCheckDate);
        return { equipment: eq, nextCheckDate, days };
      })
      .filter(({ days }) => days <= 7)
      .map(({ equipment: eq, nextCheckDate, days }) => {
        const autoId = `auto-ins-${eq.id}`;
        return {
          id: autoId,
          category: 'inspection' as TodoCategory,
          title: `${eq.name} 需要检查`,
          description: `${eq.name}（${eq.location}）需进行检查，上次检查${formatDate(eq.lastCheckDate)}`,
          dueDate: nextCheckDate,
          priority: computePriority(days),
          relatedId: eq.id,
          completed: completedAutoIds.has(autoId),
          completedAt: '',
          remindDays: 7,
          responsibleId: '',
          responsibleName: '',
          createdAt: eq.createdAt,
        };
      });
  }, [equipments, completedAutoIds]);

  const autoGasTodos = useMemo(() => {
    return gasValves
      .map((valve) => {
        const nextInspectionDate = addDays(valve.lastInspection, valve.cycleDays);
        const days = daysFromNow(nextInspectionDate);
        return { valve, nextInspectionDate, days };
      })
      .filter(({ days }) => days <= 7)
      .map(({ valve, nextInspectionDate, days }) => {
        const autoId = `auto-gas-${valve.id}`;
        return {
          id: autoId,
          category: 'gas' as TodoCategory,
          title: `${valve.name} 需要检测`,
          description: `${valve.name}（${valve.location}）需进行燃气检测，上次检测${formatDate(valve.lastInspection)}`,
          dueDate: nextInspectionDate,
          priority: computePriority(days),
          relatedId: valve.id,
          completed: completedAutoIds.has(autoId),
          completedAt: '',
          remindDays: 7,
          responsibleId: '',
          responsibleName: '',
          createdAt: '',
        };
      });
  }, [gasValves, completedAutoIds]);

  const autoDrillTodos = useMemo(() => {
    return drillRecords
      .filter((drill) => drill.status === 'planned' && daysFromNow(drill.plannedDate) <= 30)
      .map((drill) => {
        const days = daysFromNow(drill.plannedDate);
        const autoId = `auto-drill-${drill.id}`;
        return {
          id: autoId,
          category: 'drill' as TodoCategory,
          title: `演练计划：${drill.objective}`,
          description: `计划日期${formatDate(drill.plannedDate)}，负责人${drill.responsibleName}，${days < 0 ? `已逾期${-days}天` : `还剩${days}天`}`,
          dueDate: drill.plannedDate,
          priority: computePriority(days),
          relatedId: drill.id,
          completed: completedAutoIds.has(autoId),
          completedAt: '',
          remindDays: 30,
          responsibleId: drill.responsibleId,
          responsibleName: drill.responsibleName,
          createdAt: '',
        };
      });
  }, [drillRecords, completedAutoIds]);

  const manualTodos = useMemo(() => {
    return todoItems.filter((t) => !t.id.startsWith('auto-'));
  }, [todoItems]);

  const allTodos = useMemo(() => {
    const auto = [...autoEquipmentTodos, ...autoInspectionTodos, ...autoGasTodos, ...autoDrillTodos];
    const all = [...auto, ...manualTodos];
    const priorityOrder: Record<TodoPriority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
    return all.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) return priorityOrder[a.priority] - priorityOrder[b.priority];
      return daysFromNow(a.dueDate) - daysFromNow(b.dueDate);
    });
  }, [autoEquipmentTodos, autoInspectionTodos, autoGasTodos, autoDrillTodos, manualTodos]);

  const filteredTodos = useMemo(() => {
    if (activeCategory === 'all') return allTodos;
    return allTodos.filter((t) => t.category === activeCategory);
  }, [allTodos, activeCategory]);

  const stats = useMemo(() => {
    const pending = allTodos.filter((t) => !t.completed).length;
    const urgent = allTodos.filter((t) => !t.completed && t.priority === 'urgent').length;
    const today = allTodos.filter((t) => !t.completed && daysFromNow(t.dueDate) === 0).length;
    const completed = allTodos.filter((t) => t.completed).length;
    return { pending, urgent, today, completed };
  }, [allTodos]);

  const groupedRules = useMemo(() => {
    const groups: Record<TodoCategory, ReminderRule[]> = { equipment: [], inspection: [], gas: [], drill: [] };
    reminderRules.forEach((rule) => { groups[rule.category].push(rule); });
    return groups;
  }, [reminderRules]);

  const handleComplete = (item: TodoItem) => {
    if (item.id.startsWith('auto-')) {
      addTodo({ ...item, completed: true, completedAt: new Date().toISOString() });
    } else {
      completeTodo(item.id);
    }
  };

  const handleOpenDelete = (item: TodoItem) => {
    setDeletingItem(item);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    if (deletingItem.id.startsWith('auto-')) {
      addTodo({ ...deletingItem, completed: true, completedAt: new Date().toISOString() });
    } else {
      deleteTodo(deletingItem.id);
    }
    setDeletingItem(null);
  };

  const handleToggleRule = (rule: ReminderRule) => {
    updateReminderRule(rule.id, { enabled: !rule.enabled });
  };

  const getMemberName = (id: string) => {
    const member = members.find((m) => m.id === id);
    return member?.name || '';
  };

  return (
    <div className="min-h-full">
      <PageHeader title="待办中心" description="统一管理消防安全的各类待办事项与提醒规则" />

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="待办事项"
            value={stats.pending}
            color="blue"
            icon={<ListTodo className="w-7 h-7" />}
          />
          <StatCard
            title="紧急事项"
            value={stats.urgent}
            color="red"
            icon={<AlertTriangle className="w-7 h-7" />}
          />
          <StatCard
            title="今日到期"
            value={stats.today}
            color="orange"
            icon={<CalendarClock className="w-7 h-7" />}
          />
          <StatCard
            title="已完成"
            value={stats.completed}
            color="green"
            icon={<CheckCircle2 className="w-7 h-7" />}
          />
        </div>

        <div className="card-base p-4">
          <div className="flex items-center gap-3 mb-4">
            <button
              type="button"
              className={cn(
                'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                activeView === 'todos'
                  ? 'bg-fire-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
              onClick={() => setActiveView('todos')}
            >
              <ListTodo className="w-4 h-4" />
              待办事项
            </button>
            <button
              type="button"
              className={cn(
                'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                activeView === 'rules'
                  ? 'bg-fire-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
              onClick={() => setActiveView('rules')}
            >
              <Settings2 className="w-4 h-4" />
              提醒规则
            </button>
          </div>

          {activeView === 'todos' && (
            <>
              <div className="flex flex-wrap gap-2 mb-4">
                {categoryTabs.map((tab) => {
                  const count =
                    tab.key === 'all'
                      ? allTodos.filter((t) => !t.completed).length
                      : allTodos.filter((t) => !t.completed && t.category === tab.key).length;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      className={cn(
                        'px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
                        activeCategory === tab.key
                          ? 'bg-fire-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      )}
                      onClick={() => setActiveCategory(tab.key)}
                    >
                      {tab.label}
                      {count > 0 && (
                        <span className={cn(
                          'ml-1.5 px-1.5 py-0.5 rounded-full text-xs',
                          activeCategory === tab.key ? 'bg-white/20' : 'bg-slate-200'
                        )}>
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {filteredTodos.length === 0 ? (
                <Empty text="暂无待办事项" />
              ) : (
                <div className="space-y-3">
                  {filteredTodos.map((item, index) => {
                    const config = categoryConfig[item.category];
                    const CategoryIcon = config.icon;
                    const pConfig = priorityConfig[item.priority];
                    const daysLeft = daysFromNow(item.dueDate);
                    const responsibleName = item.responsibleName || getMemberName(item.responsibleId);

                    return (
                      <div
                        key={item.id}
                        className={cn(
                          'rounded-xl border border-slate-200 bg-white p-4 animate-fade-in-up transition-all',
                          item.completed && 'opacity-60'
                        )}
                        style={{ animationDelay: `${Math.min(index * 40, 300)}ms` }}
                      >
                        <div className="flex items-start gap-4">
                          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', config.bgColor, config.color)}>
                            <CategoryIcon className="w-5 h-5" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={cn('badge-base text-xs', config.bgColor, config.color)}>
                                {config.label}
                              </span>
                              <span className={cn('badge-base text-xs', pConfig.className)}>
                                {pConfig.label}
                              </span>
                              {item.completed && (
                                <span className="badge-base text-xs bg-green-100 text-green-700">已完成</span>
                              )}
                            </div>

                            <h3 className={cn('text-base font-semibold text-slate-800 mb-0.5', item.completed && 'line-through')}>
                              {item.title}
                            </h3>
                            <p className="text-sm text-slate-500 mb-2">{item.description}</p>

                            <div className="flex items-center flex-wrap gap-3 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {formatDate(item.dueDate)}
                                {daysLeft < 0 && <span className="text-fire-600 font-medium">（已逾期{-daysLeft}天）</span>}
                                {daysLeft === 0 && <span className="text-orange-600 font-medium">（今天到期）</span>}
                                {daysLeft > 0 && <span>（还剩{daysLeft}天）</span>}
                              </span>
                              {responsibleName && (
                                <span className="flex items-center gap-1">
                                  <Users className="w-3.5 h-3.5" />
                                  {responsibleName}
                                </span>
                              )}
                            </div>
                          </div>

                          {!item.completed && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                className="p-2 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                                title="完成"
                                onClick={() => handleComplete(item)}
                              >
                                <CheckCircle2 className="w-5 h-5" />
                              </button>
                              <button
                                type="button"
                                className="p-2 rounded-lg text-fire-500 hover:bg-fire-50 transition-colors"
                                title="删除"
                                onClick={() => handleOpenDelete(item)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {activeView === 'rules' && (
            <div className="space-y-6">
              {(Object.entries(groupedRules) as [TodoCategory, ReminderRule[]][]).map(([category, rules]) => {
                const config = categoryConfig[category];
                const CategoryIcon = config.icon;
                return (
                  <div key={category}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', config.bgColor, config.color)}>
                        <CategoryIcon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-semibold text-slate-700">{config.label}</h3>
                    </div>
                    <div className="space-y-2">
                      {rules.map((rule) => {
                        const levelConfig = reminderLevelConfig[rule.level];
                        return (
                          <div
                            key={rule.id}
                            className={cn(
                              'flex items-center justify-between p-3 rounded-lg border transition-colors',
                              rule.enabled ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100 opacity-60'
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <Bell className={cn('w-4 h-4', rule.enabled ? 'text-slate-500' : 'text-slate-300')} />
                              <span className="text-sm text-slate-700">提前 {rule.daysBefore} 天提醒</span>
                              <span className={cn('badge-base text-xs', levelConfig.className)}>
                                {levelConfig.label}
                              </span>
                            </div>
                            <button
                              type="button"
                              className={cn(
                                'relative w-10 h-5 rounded-full transition-colors',
                                rule.enabled ? 'bg-safety-500' : 'bg-slate-300'
                              )}
                              onClick={() => handleToggleRule(rule)}
                            >
                              <span
                                className={cn(
                                  'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform',
                                  rule.enabled ? 'left-5' : 'left-0.5'
                                )}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="删除确认"
        onConfirm={handleConfirmDelete}
        confirmText="删除"
        cancelText="取消"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-fire-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-fire-600" />
          </div>
          <div className="text-sm text-slate-600 leading-relaxed">
            <p>确定要删除这个待办事项吗？</p>
            {deletingItem && <p className="mt-1 font-medium text-slate-700">{deletingItem.title}</p>}
          </div>
        </div>
      </Modal>
    </div>
  );
}
