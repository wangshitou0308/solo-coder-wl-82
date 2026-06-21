import { useState, useMemo, useEffect } from 'react';
import {
  ShieldCheck,
  Wrench,
  RefreshCw,
  MapPin,
  CalendarDays,
  Download,
  Trash2,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ClipboardCheck
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import StatCard from '@/components/StatCard';
import { useEquipmentStore } from '@/store/equipmentStore';
import { useInspectionStore } from '@/store/inspectionStore';
import { useFamilyMemberStore } from '@/store/familyMemberStore';
import type { Equipment, CheckResult, InspectionCheckItem } from '@/types';
import {
  formatDate,
  addDays,
  getToday,
  daysFromNow
} from '@/utils/dateUtils';
import { calculateCoverage } from '@/utils/statsUtils';
import { cn } from '@/lib/utils';

type TabKey = 'todo' | 'completed' | 'overdue';

const EQUIPMENT_CHECK_ITEMS: Record<string, string[]> = {
  fire_extinguisher: ['压力表指示正常', '安全销完好', '喷管无堵塞', '瓶体无锈蚀', '铅封完好'],
  smoke_alarm: ['指示灯正常闪烁', '测试按钮响应', '电池电量充足', '安装位置正确', '无灰尘遮挡'],
  gas_alarm: ['指示灯正常', '测试按钮响应', '传感器有效', '安装位置正确', '无油污覆盖'],
  escape_rope: ['绳体无磨损断裂', '挂钩牢固', '长度足够', '存放位置便于取用', '包装完好'],
  fire_blanket: ['包装完好', '无破损', '存放位置正确', '材质无老化', '尺寸符合要求'],
  other: ['外观检查', '功能测试']
};

interface TodoItem {
  equipment: Equipment;
  nextCheckDate: string;
  daysLeft: number;
  isOverdue: boolean;
}

export default function InspectionPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('todo');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [checkDate, setCheckDate] = useState(getToday());
  const [checkResult, setCheckResult] = useState<CheckResult>('pass');
  const [notes, setNotes] = useState('');
  const [responsibleId, setResponsibleId] = useState('');
  const [responsibleName, setResponsibleName] = useState('');
  const [checkItems, setCheckItems] = useState<InspectionCheckItem[]>([]);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailRecord, setDetailRecord] = useState<any>(null);

  const { equipments, updateEquipment } = useEquipmentStore();
  const { inspectionRecords, addRecord, deleteRecord } = useInspectionStore();
  const { members } = useFamilyMemberStore();

  const todoList = useMemo<TodoItem[]>(() => {
    const today = getToday();
    const todayPlus7 = addDays(today, 7);

    return equipments
      .map((eq) => {
        const nextCheckDate = addDays(eq.lastCheckDate, eq.checkCycleDays);
        const daysLeft = daysFromNow(nextCheckDate);
        const isOverdue = daysLeft < 0;
        const isWithin7Days = daysLeft <= 7;

        const hasRecentRecord = inspectionRecords.some(
          (r) =>
            r.equipmentId === eq.id &&
            daysFromNow(r.checkDate) > -eq.checkCycleDays / 2
        );

        return {
          equipment: eq,
          nextCheckDate,
          daysLeft,
          isOverdue,
          isWithin7Days,
          hasRecentRecord
        };
      })
      .filter(
        (item) =>
          (item.isWithin7Days || item.isOverdue) && !item.hasRecentRecord
      )
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [equipments, inspectionRecords]);

  const overdueList = useMemo(
    () => todoList.filter((item) => item.isOverdue),
    [todoList]
  );

  const pendingList = useMemo(
    () => todoList.filter((item) => !item.isOverdue),
    [todoList]
  );

  const completedRecords = useMemo(() => {
    return [...inspectionRecords]
      .map((record) => {
        const equipment = equipments.find(
          (eq) => eq.id === record.equipmentId
        );
        return { ...record, equipment };
      })
      .filter((r) => r.equipment)
      .sort(
        (a, b) =>
          new Date(b.checkDate).getTime() - new Date(a.checkDate).getTime()
      );
  }, [inspectionRecords, equipments]);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const stats = useMemo(() => {
    const thisMonthRecords = inspectionRecords.filter((r) => {
      const d = new Date(r.checkDate);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const thisMonthChecked = new Set(
      thisMonthRecords.map((r) => r.equipmentId)
    ).size;

    const pendingCount = pendingList.length;
    const overdueCount = overdueList.length;
    const passCount = thisMonthRecords.filter((r) => r.result === 'pass').length;
    const passRate = calculateCoverage(thisMonthRecords.length, passCount);

    return {
      thisMonthChecked,
      pendingCount,
      overdueCount,
      passRate
    };
  }, [
    inspectionRecords,
    pendingList,
    overdueList,
    currentMonth,
    currentYear
  ]);

  const handleOpenCheckModal = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setCheckDate(getToday());
    setCheckResult('pass');
    setNotes('');
    setResponsibleId('');
    setResponsibleName('');
    const items = EQUIPMENT_CHECK_ITEMS[equipment.type] || EQUIPMENT_CHECK_ITEMS.other;
    setCheckItems(items.map((name) => ({ name, passed: false, remark: '' })));
    setModalOpen(true);
  };

  useEffect(() => {
    if (selectedEquipment) {
      const items = EQUIPMENT_CHECK_ITEMS[selectedEquipment.type] || EQUIPMENT_CHECK_ITEMS.other;
      setCheckItems(items.map((name) => ({ name, passed: false, remark: '' })));
    }
  }, [selectedEquipment]);

  const handleSubmitCheck = () => {
    if (!selectedEquipment) return;

    addRecord({
      equipmentId: selectedEquipment.id,
      checkDate,
      result: checkResult,
      notes,
      responsibleId,
      responsibleName,
      checkItems
    });

    updateEquipment(selectedEquipment.id, {
      lastCheckDate: checkDate
    });

    setModalOpen(false);
  };

  const handleViewDetail = (record: any) => {
    setDetailRecord(record);
    setDetailModalOpen(true);
  };

  const handleDeleteRecord = (id: string) => {
    if (window.confirm('确定要删除这条检查记录吗？')) {
      deleteRecord(id);
    }
  };

  const handleExport = () => {
    const headers = ['器材名称', '位置', '检查日期', '检查结果', '备注'];
    const rows = completedRecords.map((r) => [
      r.equipment?.name || '',
      r.equipment?.location || '',
      r.checkDate,
      r.result === 'pass'
        ? '合格'
        : r.result === 'maintenance'
        ? '需维护'
        : '已更换',
      r.notes || ''
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `检查记录_${formatDate(getToday(), 'yyyyMMdd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getProgressColor = (daysLeft: number, isOverdue: boolean) => {
    if (isOverdue) return 'from-red-500 to-red-600';
    if (daysLeft <= 1) return 'from-orange-500 to-red-500';
    if (daysLeft <= 3) return 'from-yellow-500 to-orange-500';
    return 'from-green-500 to-green-600';
  };

  const getProgressPercent = (daysLeft: number, cycleDays: number) => {
    if (daysLeft <= 0) return 100;
    const percent = ((cycleDays - daysLeft) / cycleDays) * 100;
    return Math.min(100, Math.max(0, percent));
  };

  const resultOptions = [
    {
      value: 'pass' as CheckResult,
      label: '合格',
      icon: ShieldCheck,
      color: 'text-green-600',
      bg: 'bg-green-50 border-green-200',
      activeBg: 'bg-green-100 border-green-400'
    },
    {
      value: 'maintenance' as CheckResult,
      label: '需维护',
      icon: Wrench,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50 border-yellow-200',
      activeBg: 'bg-yellow-100 border-yellow-400'
    },
    {
      value: 'replaced' as CheckResult,
      label: '已更换',
      icon: RefreshCw,
      color: 'text-safety-600',
      bg: 'bg-safety-50 border-safety-200',
      activeBg: 'bg-safety-100 border-safety-400'
    }
  ];

  const renderTodoCard = (item: TodoItem, index: number) => {
    const { equipment, nextCheckDate, daysLeft, isOverdue } = item;
    const progressPercent = getProgressPercent(
      daysLeft,
      equipment.checkCycleDays
    );
    const progressColor = getProgressColor(daysLeft, isOverdue);

    return (
      <div
        key={equipment.id}
        className={cn(
          'card-base p-5 animate-fade-in-up',
          isOverdue && 'border border-fire-200 animate-pulse-danger'
        )}
        style={{ animationDelay: `${index * 80}ms` }}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-800">{equipment.name}</h3>
            {isOverdue ? (
              <span className="badge-base bg-fire-100 text-fire-700 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                紧急
              </span>
            ) : (
              <span className="badge-base bg-green-100 text-green-700 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                正常
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>{equipment.location}</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-slate-400" />
              <span>上次：{equipment.lastCheckDate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-slate-400" />
              <span>应检：{nextCheckDate}</span>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500">检查周期进度</span>
            <span
              className={cn(
                'font-medium',
                isOverdue
                  ? 'text-fire-600'
                  : daysLeft <= 1
                  ? 'text-orange-600'
                  : 'text-slate-600'
              )}
            >
              {isOverdue
                ? `已逾期 ${Math.abs(daysLeft)} 天`
                : daysLeft === 0
                ? '今天到期'
                : `还剩 ${daysLeft} 天`}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                progressColor
              )}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <button
          onClick={() => handleOpenCheckModal(equipment)}
          className="btn-fire w-full"
        >
          <ClipboardCheck className="w-4 h-4" />
          立即检查
        </button>
      </div>
    );
  };

  const renderCompletedTimeline = () => {
    if (completedRecords.length === 0) {
      return (
        <div className="card-base p-12 text-center">
          <div className="text-slate-400 mb-2">
            <ClipboardCheck className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-slate-500">暂无检查记录</p>
        </div>
      );
    }

    return (
      <div className="relative">
        <div className="absolute left-4 top-2 bottom-2 w-px bg-slate-200" />

        <div className="space-y-5">
          {completedRecords.map((record, index) => (
            <div
              key={record.id}
              className="relative pl-11 animate-fade-in-up"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-green-500 border-4 border-white shadow-md flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>

              <div className="card-base p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-medium text-slate-800">
                      {record.equipment?.name}
                    </h4>
                    <StatusBadge
                      status={record.result}
                      type="check"
                      size="sm"
                    />
                  </div>
                  <span className="text-sm text-slate-500 flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {record.checkDate}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{record.equipment?.location}</span>
                </div>

                {record.responsibleName && (
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                    <ClipboardCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>负责人：{record.responsibleName}</span>
                  </div>
                )}

                {record.notes && (
                  <p className="text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2 mb-3">
                    {record.notes}
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleViewDetail(record)}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    查看详情
                  </button>
                  <button
                    onClick={() => handleDeleteRecord(record.id)}
                    className="btn-danger px-3 py-1.5 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCurrentTab = () => {
    switch (activeTab) {
      case 'todo':
        if (pendingList.length === 0) {
          return (
            <div className="card-base p-12 text-center">
              <div className="text-slate-400 mb-2">
                <CheckCircle2 className="w-12 h-12 mx-auto" />
              </div>
              <p className="text-slate-500">暂无待办检查任务</p>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {pendingList.map((item, index) => renderTodoCard(item, index))}
          </div>
        );
      case 'completed':
        return renderCompletedTimeline();
      case 'overdue':
        if (overdueList.length === 0) {
          return (
            <div className="card-base p-12 text-center">
              <div className="text-green-500 mb-2">
                <ShieldCheck className="w-12 h-12 mx-auto" />
              </div>
              <p className="text-slate-500">暂无逾期任务，做得好！</p>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {overdueList.map((item, index) => renderTodoCard(item, index))}
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="检查任务管理"
        description="管理消防器材的日常检查任务，记录检查结果与历史"
        actions={
          <button onClick={handleExport} className="btn-outline">
            <Download className="w-4 h-4" />
            导出检查记录
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="本月已检查"
          value={stats.thisMonthChecked}
          suffix="台"
          icon={<CheckCircle2 className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="待检查"
          value={stats.pendingCount}
          suffix="台"
          icon={<Clock className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="逾期未检查"
          value={stats.overdueCount}
          suffix="台"
          icon={<AlertTriangle className="w-6 h-6" />}
          color="red"
        />
        <StatCard
          title="合格率"
          value={stats.passRate}
          suffix="%"
          icon={<ShieldCheck className="w-6 h-6" />}
          color="green"
        />
      </div>

      <div className="card-base p-1.5 inline-flex gap-1">
        <button
          onClick={() => setActiveTab('todo')}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
            activeTab === 'todo'
              ? 'bg-fire-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          )}
        >
          待办任务
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-xs font-semibold',
              activeTab === 'todo'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-600'
            )}
          >
            {pendingList.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
            activeTab === 'completed'
              ? 'bg-fire-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          )}
        >
          已完成
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-xs font-semibold',
              activeTab === 'completed'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-600'
            )}
          >
            {completedRecords.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('overdue')}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
            activeTab === 'overdue'
              ? 'bg-fire-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          )}
        >
          逾期任务
          {overdueList.length > 0 && (
            <span
              className={cn(
                'px-2 py-0.5 rounded-full text-xs font-semibold',
                activeTab === 'overdue'
                  ? 'bg-white/20 text-white'
                  : 'bg-fire-100 text-fire-700'
              )}
            >
              {overdueList.length}
            </span>
          )}
        </button>
      </div>

      {renderCurrentTab()}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="设备检查记录"
        onConfirm={handleSubmitCheck}
        confirmText="提交检查"
        cancelText="取消"
      >
        {selectedEquipment && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-800">
                  {selectedEquipment.name}
                </h3>
                <StatusBadge
                  status={selectedEquipment.status}
                  type="equipment"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{selectedEquipment.location}</span>
              </div>
            </div>

            <div>
              <label className="label-base">负责人</label>
              <select
                value={responsibleId}
                onChange={(e) => {
                  const id = e.target.value;
                  setResponsibleId(id);
                  const member = members.find((m) => m.id === id);
                  setResponsibleName(member ? member.name : '');
                }}
                className="input-base"
              >
                <option value="">请选择负责人</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}（{member.relation}）
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-base">检查日期</label>
              <input
                type="date"
                value={checkDate}
                onChange={(e) => setCheckDate(e.target.value)}
                className="input-base"
              />
            </div>

            <div>
              <label className="label-base">检查结果</label>
              <div className="grid grid-cols-3 gap-2">
                {resultOptions.map((option) => {
                  const Icon = option.icon;
                  const isActive = checkResult === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setCheckResult(option.value)}
                      className={cn(
                        'flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                        isActive ? option.activeBg : option.bg
                      )}
                    >
                      <Icon
                        className={cn(
                          'w-6 h-6',
                          isActive ? option.color : 'text-slate-400'
                        )}
                      />
                      <span
                        className={cn(
                          'text-xs font-medium',
                          isActive ? option.color : 'text-slate-500'
                        )}
                      >
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {checkItems.length > 0 && (
              <div>
                <label className="label-base">检查项目</label>
                <div className="space-y-2">
                  {checkItems.map((item, index) => (
                    <div
                      key={item.name}
                      className={cn(
                        'flex items-start gap-3 p-3 rounded-xl border-2 transition-all',
                        item.passed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-slate-50 border-slate-200'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={item.passed}
                        onChange={(e) => {
                          const newItems = [...checkItems];
                          newItems[index] = { ...newItems[index], passed: e.target.checked };
                          setCheckItems(newItems);
                        }}
                        className="mt-0.5 w-4 h-4 rounded border-slate-300 text-green-600 focus:ring-green-500"
                      />
                      <div className="flex-1 min-w-0">
                        <span
                          className={cn(
                            'text-sm font-medium',
                            item.passed ? 'text-green-700' : 'text-slate-700'
                          )}
                        >
                          {item.name}
                        </span>
                        <input
                          type="text"
                          value={item.remark}
                          onChange={(e) => {
                            const newItems = [...checkItems];
                            newItems[index] = { ...newItems[index], remark: e.target.value };
                            setCheckItems(newItems);
                          }}
                          placeholder="备注（可选）"
                          className="input-base mt-1 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="label-base">备注</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="请输入检查备注（可选）"
                className="input-base resize-none"
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="检查记录详情"
        onConfirm={() => setDetailModalOpen(false)}
        confirmText="关闭"
        cancelText=""
      >
        {detailRecord && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-800">
                  {detailRecord.equipment?.name}
                </h3>
                <StatusBadge
                  status={detailRecord.result}
                  type="check"
                  size="md"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{detailRecord.equipment?.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                <CalendarDays className="w-4 h-4 text-slate-400" />
                <span>检查日期：{detailRecord.checkDate}</span>
              </div>
              {detailRecord.responsibleName && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <ClipboardCheck className="w-4 h-4 text-slate-400" />
                  <span>负责人：{detailRecord.responsibleName}</span>
                </div>
              )}
            </div>

            <div>
              <label className="label-base">检查备注</label>
              <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 min-h-[80px]">
                {detailRecord.notes || '暂无备注'}
              </div>
            </div>

            {detailRecord.checkItems && detailRecord.checkItems.length > 0 && (
              <div>
                <label className="label-base">检查项目</label>
                <div className="space-y-2">
                  {detailRecord.checkItems.map((item: InspectionCheckItem, index: number) => (
                    <div
                      key={index}
                      className={cn(
                        'flex items-start gap-3 p-3 rounded-xl border-2',
                        item.passed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-red-50 border-red-200'
                      )}
                    >
                      <div className="mt-0.5">
                        {item.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span
                          className={cn(
                            'text-sm font-medium',
                            item.passed ? 'text-green-700' : 'text-red-700'
                          )}
                        >
                          {item.name}
                        </span>
                        {item.remark && (
                          <p className="text-xs text-slate-500 mt-0.5">{item.remark}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="text-xs text-slate-400">
              记录创建时间：
              {formatDate(detailRecord.createdAt, 'yyyy-MM-dd HH:mm')}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
