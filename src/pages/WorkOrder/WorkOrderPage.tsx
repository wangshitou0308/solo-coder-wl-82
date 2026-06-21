import { useState, useMemo } from 'react';
import {
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  Plus,
  Trash2,
  Eye
} from 'lucide-react';
import type { WorkOrder, WorkOrderStatus, WorkOrderSource } from '@/types';
import { useWorkOrderStore } from '@/store/workOrderStore';
import { useFamilyMemberStore } from '@/store/familyMemberStore';
import { useInspectionStore } from '@/store/inspectionStore';
import { useGasStore } from '@/store/gasStore';
import { useEquipmentStore } from '@/store/equipmentStore';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';
import { formatDate, getToday } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

const sourceLabels: Record<WorkOrderSource, string> = {
  inspection: '检查异常',
  gas: '燃气不合格'
};

const sourceBadgeColors: Record<WorkOrderSource, string> = {
  inspection: 'bg-yellow-100 text-yellow-700',
  gas: 'bg-fire-100 text-fire-700'
};

const statusLabels: Record<WorkOrderStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  resolved: '已解决',
  closed: '已关闭'
};

const statusColors: Record<WorkOrderStatus, string> = {
  pending: 'bg-fire-100 text-fire-700',
  processing: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-slate-100 text-slate-700'
};

const statusLeftBarColors: Record<WorkOrderStatus, string> = {
  pending: 'bg-fire-500',
  processing: 'bg-yellow-500',
  resolved: 'bg-green-500',
  closed: 'bg-slate-400'
};

const statusStatColors: Record<WorkOrderStatus, 'red' | 'orange' | 'green' | 'default'> = {
  pending: 'red',
  processing: 'orange',
  resolved: 'green',
  closed: 'default'
};

const statusStatIcons: Record<WorkOrderStatus, React.ReactNode> = {
  pending: <AlertTriangle className="w-6 h-6" />,
  processing: <Clock className="w-6 h-6" />,
  resolved: <CheckCircle2 className="w-6 h-6" />,
  closed: <ClipboardList className="w-6 h-6" />
};

const filterTabs: { key: 'all' | WorkOrderStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'processing', label: '处理中' },
  { key: 'resolved', label: '已解决' },
  { key: 'closed', label: '已关闭' }
];

export default function WorkOrderPage() {
  const { workOrders, addWorkOrder, updateWorkOrder, deleteWorkOrder, resolveWorkOrder } = useWorkOrderStore();
  const { members } = useFamilyMemberStore();
  const { inspectionRecords } = useInspectionStore();
  const { gasInspections } = useGasStore();
  const { equipments } = useEquipmentStore();

  const [activeTab, setActiveTab] = useState<'all' | WorkOrderStatus>('all');

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<WorkOrder | null>(null);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assigningOrder, setAssigningOrder] = useState<WorkOrder | null>(null);
  const [assigneeId, setAssigneeId] = useState('');

  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [resolvingOrder, setResolvingOrder] = useState<WorkOrder | null>(null);
  const [resolution, setResolution] = useState('');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const counts: Record<WorkOrderStatus, number> = {
      pending: 0,
      processing: 0,
      resolved: 0,
      closed: 0
    };
    workOrders.forEach((wo) => {
      counts[wo.status] = (counts[wo.status] || 0) + 1;
    });
    return counts;
  }, [workOrders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return workOrders;
    return workOrders.filter((wo) => wo.status === activeTab);
  }, [workOrders, activeTab]);

  const autoGeneratableItems = useMemo(() => {
    const items: { source: WorkOrderSource; relatedId: string; title: string; description: string }[] = [];

    const existingInspectionRelatedIds = new Set(
      workOrders.filter((wo) => wo.source === 'inspection').map((wo) => wo.relatedId)
    );

    inspectionRecords
      .filter((r) => r.result === 'maintenance')
      .forEach((r) => {
        if (existingInspectionRelatedIds.has(r.id)) return;
        const equipment = equipments.find((eq) => eq.id === r.equipmentId);
        items.push({
          source: 'inspection',
          relatedId: r.id,
          title: equipment ? `${equipment.name}需维护` : '器材需维护',
          description: r.notes || `${equipment?.name || '器材'}检查结果为需维护，请及时处理`
        });
      });

    const existingGasRelatedIds = new Set(
      workOrders.filter((wo) => wo.source === 'gas').map((wo) => wo.relatedId)
    );

    gasInspections
      .filter((gi) => gi.result === '不合格')
      .forEach((gi) => {
        if (existingGasRelatedIds.has(gi.id)) return;
        items.push({
          source: 'gas',
          relatedId: gi.id,
          title: '燃气检测不合格',
          description: gi.notes || '燃气检测结果不合格，请及时维修处理'
        });
      });

    return items;
  }, [inspectionRecords, gasInspections, workOrders, equipments]);

  const handleOpenDetail = (order: WorkOrder) => {
    setViewingOrder(order);
    setDetailModalOpen(true);
  };

  const handleOpenAssign = (order: WorkOrder) => {
    setAssigningOrder(order);
    setAssigneeId(order.assigneeId || '');
    setAssignModalOpen(true);
  };

  const handleConfirmAssign = () => {
    if (!assigningOrder || !assigneeId) return;
    const member = members.find((m) => m.id === assigneeId);
    updateWorkOrder(assigningOrder.id, {
      assigneeId,
      assigneeName: member?.name || '',
      status: 'processing'
    });
    setAssignModalOpen(false);
  };

  const handleOpenResolve = (order: WorkOrder) => {
    setResolvingOrder(order);
    setResolution('');
    setResolveModalOpen(true);
  };

  const handleConfirmResolve = () => {
    if (!resolvingOrder || !resolution.trim()) return;
    resolveWorkOrder(resolvingOrder.id, resolution.trim());
    setResolveModalOpen(false);
  };

  const handleOpenDelete = (id: string) => {
    setDeletingId(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;
    deleteWorkOrder(deletingId);
    setDeletingId(null);
  };

  const handleAutoGenerate = (item: typeof autoGeneratableItems[number]) => {
    addWorkOrder({
      source: item.source,
      relatedId: item.relatedId,
      title: item.title,
      description: item.description,
      status: 'pending',
      assigneeId: '',
      assigneeName: '',
      resolvedAt: '',
      resolution: ''
    });
  };

  return (
    <div className="min-h-full">
      <PageHeader
        title="处置工单"
        description="管理检查异常和燃气不合格产生的处置工单，跟踪处理进度"
      />

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {(Object.keys(statusLabels) as WorkOrderStatus[]).map((status) => (
            <StatCard
              key={status}
              title={statusLabels[status]}
              value={stats[status]}
              suffix="件"
              icon={statusStatIcons[status]}
              color={statusStatColors[status]}
            />
          ))}
        </div>

        {autoGeneratableItems.length > 0 && (
          <div className="card-base p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              <span className="text-sm font-semibold text-slate-700">
                可自动创建的工单（{autoGeneratableItems.length}）
              </span>
            </div>
            <div className="space-y-2">
              {autoGeneratableItems.map((item) => (
                <div
                  key={`${item.source}-${item.relatedId}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-orange-50 border border-orange-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={cn('badge-base shrink-0', sourceBadgeColors[item.source])}>
                      {sourceLabels[item.source]}
                    </span>
                    <span className="text-sm text-slate-700 truncate">{item.title}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-fire shrink-0 !py-1.5 !px-3 text-xs"
                    onClick={() => handleAutoGenerate(item)}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    创建工单
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card-base p-1.5 inline-flex gap-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
                activeTab === tab.key
                  ? 'bg-fire-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              {tab.key !== 'all' && stats[tab.key] > 0 && (
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-semibold',
                    activeTab === tab.key
                      ? 'bg-white/20 text-white'
                      : tab.key === 'pending'
                      ? 'bg-fire-100 text-fire-700'
                      : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {stats[tab.key]}
                </span>
              )}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="card-base py-20 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <ClipboardList className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm">暂无工单数据</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredOrders.map((order, index) => (
              <div
                key={order.id}
                className="card-base relative overflow-hidden animate-fade-in-up"
                style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
              >
                <div className={cn('absolute left-0 top-0 bottom-0 w-1', statusLeftBarColors[order.status])} />

                <div className="p-5 pl-6">
                  <div className="flex items-start justify-between mb-3">
                    <span className={cn('badge-base', sourceBadgeColors[order.source])}>
                      {sourceLabels[order.source]}
                    </span>
                    <span className={cn('badge-base', statusColors[order.status])}>
                      {statusLabels[order.status]}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 mb-1 truncate">{order.title}</h3>
                  <p className="text-sm text-slate-500 line-clamp-2 mb-4">{order.description}</p>

                  <div className="space-y-2 py-3 border-y border-slate-100">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 shrink-0">负责人</span>
                      <span className={cn('ml-auto', order.assigneeName ? 'text-slate-700' : 'text-slate-400')}>
                        {order.assigneeName || '未分配'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 shrink-0">创建时间</span>
                      <span className="text-slate-700 ml-auto">{formatDate(order.createdAt)}</span>
                    </div>
                    {order.status === 'resolved' && order.resolution && (
                      <div className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-slate-500 shrink-0">处理结果</span>
                        <span className="text-slate-700 ml-auto text-right line-clamp-2">{order.resolution}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-sm text-safety-600 hover:text-safety-700 font-medium"
                      onClick={() => handleOpenDetail(order)}
                    >
                      <Eye className="w-4 h-4" />
                      查看详情
                    </button>
                    <div className="flex items-center gap-1.5">
                      {(order.status === 'pending' || order.status === 'processing') && (
                        <button
                          type="button"
                          className="p-2 rounded-lg text-safety-600 hover:bg-safety-50 transition-colors"
                          title="分配"
                          onClick={() => handleOpenAssign(order)}
                        >
                          <User className="w-4 h-4" />
                        </button>
                      )}
                      {(order.status === 'pending' || order.status === 'processing') && (
                        <button
                          type="button"
                          className="p-2 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                          title="解决"
                          onClick={() => handleOpenResolve(order)}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        className="p-2 rounded-lg text-fire-500 hover:bg-fire-50 hover:text-fire-700 transition-colors"
                        title="删除"
                        onClick={() => handleOpenDelete(order.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="工单详情"
        onConfirm={() => setDetailModalOpen(false)}
        confirmText="关闭"
        cancelText=""
      >
        {viewingOrder && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold text-slate-800">{viewingOrder.title}</h3>
                </div>
                <p className="text-sm text-slate-500">{viewingOrder.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <ClipboardList className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">工单来源</p>
                  <span className={cn('badge-base mt-0.5', sourceBadgeColors[viewingOrder.source])}>
                    {sourceLabels[viewingOrder.source]}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">当前状态</p>
                  <span className={cn('badge-base mt-0.5', statusColors[viewingOrder.status])}>
                    {statusLabels[viewingOrder.status]}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <User className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">负责人</p>
                  <p className="text-sm text-slate-700 font-medium">
                    {viewingOrder.assigneeName || '未分配'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">创建时间</p>
                  <p className="text-sm text-slate-700 font-medium">{formatDate(viewingOrder.createdAt)}</p>
                </div>
              </div>
            </div>

            {viewingOrder.status === 'resolved' && (
              <div className="rounded-lg bg-green-50 border border-green-100 p-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-xs font-medium text-green-700">处理结果</span>
                </div>
                <p className="text-sm text-green-800 leading-relaxed">{viewingOrder.resolution}</p>
                {viewingOrder.resolvedAt && (
                  <p className="text-xs text-green-600 mt-2">
                    解决时间：{formatDate(viewingOrder.resolvedAt)}
                  </p>
                )}
              </div>
            )}

            <div className="text-xs text-slate-400">
              关联ID：{viewingOrder.relatedId}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="分配工单"
        onConfirm={handleConfirmAssign}
        confirmText="确认分配"
      >
        {assigningOrder && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <h3 className="font-semibold text-slate-800 mb-1">{assigningOrder.title}</h3>
              <p className="text-sm text-slate-500">{assigningOrder.description}</p>
            </div>

            <div>
              <label className="label-base">
                选择家庭成员 <span className="text-fire-500">*</span>
              </label>
              <select
                className="input-base"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
              >
                <option value="">请选择负责人</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}（{member.relation}）
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={resolveModalOpen}
        onClose={() => setResolveModalOpen(false)}
        title="解决工单"
        onConfirm={handleConfirmResolve}
        confirmText="确认解决"
      >
        {resolvingOrder && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <h3 className="font-semibold text-slate-800 mb-1">{resolvingOrder.title}</h3>
              <p className="text-sm text-slate-500">{resolvingOrder.description}</p>
            </div>

            <div>
              <label className="label-base">
                处理结果 <span className="text-fire-500">*</span>
              </label>
              <textarea
                className="input-base min-h-[100px] resize-none"
                placeholder="请描述处理结果和采取的措施"
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
              />
            </div>
          </div>
        )}
      </Modal>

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
            <p>确定要删除这个工单吗？</p>
            <p className="mt-1">删除后无法恢复。</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
