import { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Flame,
  Zap,
  Package,
  DoorOpen,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Shield
} from 'lucide-react';
import type { HazardSource } from '@/types';
import { useHazardStore } from '@/store/hazardStore';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import StatCard from '@/components/StatCard';
import Drawer from '@/components/Drawer';
import Modal from '@/components/Modal';
import { formatDate, getToday } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

type HazardType = HazardSource['type'];
type HazardRiskLevel = HazardSource['riskLevel'];
type HazardStatus = HazardSource['status'];

const typeLabels: Record<HazardType, string> = {
  kitchen_gas: '厨房燃气',
  outlet: '插座',
  clutter: '杂物堆放',
  balcony_blockage: '阳台通道阻塞',
  other: '其他'
};

const typeIcons: Record<HazardType, typeof Flame> = {
  kitchen_gas: Flame,
  outlet: Zap,
  clutter: Package,
  balcony_blockage: DoorOpen,
  other: AlertTriangle
};

const typeIconColors: Record<HazardType, string> = {
  kitchen_gas: 'text-orange-600 bg-orange-50',
  outlet: 'text-yellow-600 bg-yellow-50',
  clutter: 'text-slate-600 bg-slate-50',
  balcony_blockage: 'text-fire-600 bg-fire-50',
  other: 'text-gray-600 bg-gray-50'
};

const riskLevelConfig: Record<HazardRiskLevel, { className: string; text: string }> = {
  high: { className: 'bg-fire-100 text-fire-700', text: '高风险' },
  medium: { className: 'bg-orange-100 text-orange-700', text: '中风险' },
  low: { className: 'bg-yellow-100 text-yellow-700', text: '低风险' }
};

const hazardStatusConfig: Record<HazardStatus, { className: string; text: string }> = {
  active: { className: 'bg-fire-100 text-fire-700', text: '待处理' },
  mitigated: { className: 'bg-yellow-100 text-yellow-700', text: '已缓解' },
  resolved: { className: 'bg-green-100 text-green-700', text: '已解决' }
};

const categoryTabs: { key: 'all' | HazardType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'kitchen_gas', label: '厨房燃气' },
  { key: 'outlet', label: '插座' },
  { key: 'clutter', label: '杂物堆放' },
  { key: 'balcony_blockage', label: '阳台通道阻塞' }
];

interface FormData {
  name: string;
  type: HazardType;
  location: string;
  floor: number;
  riskLevel: HazardRiskLevel;
  description: string;
  escapePointId: string;
  status: HazardStatus;
}

const defaultFormData: FormData = {
  name: '',
  type: 'kitchen_gas',
  location: '',
  floor: 1,
  riskLevel: 'medium',
  description: '',
  escapePointId: '',
  status: 'active'
};

export default function HazardPage() {
  const { hazards, addHazard, updateHazard, deleteHazard } = useHazardStore();

  const [activeCategory, setActiveCategory] = useState<'all' | HazardType>('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totalCount = hazards.length;
  const highRiskCount = hazards.filter((h) => h.riskLevel === 'high').length;
  const mediumRiskCount = hazards.filter((h) => h.riskLevel === 'medium').length;
  const activeCount = hazards.filter((h) => h.status === 'active').length;

  const filteredHazards = useMemo(() => {
    return hazards.filter((h) => {
      if (activeCategory !== 'all' && h.type !== activeCategory) return false;
      return true;
    });
  }, [hazards, activeCategory]);

  const handleOpenAddDrawer = () => {
    setEditingId(null);
    setFormData({ ...defaultFormData });
    setFormErrors({});
    setDrawerOpen(true);
  };

  const handleOpenEditDrawer = (hazard: HazardSource) => {
    setEditingId(hazard.id);
    setFormData({
      name: hazard.name,
      type: hazard.type,
      location: hazard.location,
      floor: hazard.floor,
      riskLevel: hazard.riskLevel,
      description: hazard.description,
      escapePointId: hazard.escapePointId,
      status: hazard.status
    });
    setFormErrors({});
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingId(null);
    setFormData(defaultFormData);
    setFormErrors({});
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.name.trim()) errors.name = '请输入危险源名称';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const hazardData = {
      name: formData.name.trim(),
      type: formData.type,
      location: formData.location.trim(),
      floor: Number(formData.floor),
      posX: 0,
      posY: 0,
      riskLevel: formData.riskLevel,
      description: formData.description.trim(),
      escapePointId: formData.escapePointId.trim(),
      status: formData.status
    };

    if (editingId) {
      updateHazard(editingId, hazardData);
    } else {
      addHazard(hazardData);
    }

    handleCloseDrawer();
  };

  const handleOpenDeleteModal = (id: string) => {
    setDeletingId(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;
    deleteHazard(deletingId);
    setDeletingId(null);
  };

  return (
    <div className="min-h-full">
      <PageHeader
        title="危险源管理"
        description="识别和管理家中的危险源，降低安全风险"
        actions={
          <button type="button" className="btn-fire" onClick={handleOpenAddDrawer}>
            <Plus className="w-4 h-4" />
            新增危险源
          </button>
        }
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="危险源总数"
            value={totalCount}
            icon={<AlertTriangle className="w-6 h-6" />}
            color="default"
          />
          <StatCard
            title="高风险"
            value={highRiskCount}
            icon={<Flame className="w-6 h-6" />}
            color="red"
          />
          <StatCard
            title="中风险"
            value={mediumRiskCount}
            icon={<Shield className="w-6 h-6" />}
            color="orange"
          />
          <StatCard
            title="待处理"
            value={activeCount}
            icon={<AlertTriangle className="w-6 h-6" />}
            color="red"
          />
        </div>

        <div className="card-base p-4">
          <div className="flex flex-wrap gap-2">
            {categoryTabs.map((tab) => (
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
              </button>
            ))}
          </div>
        </div>

        {filteredHazards.length === 0 ? (
          <div className="card-base py-20 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm">暂无数据</p>
            <button type="button" className="btn-fire mt-4" onClick={handleOpenAddDrawer}>
              <Plus className="w-4 h-4" />
              添加第一个危险源
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredHazards.map((hazard, index) => {
              const TypeIcon = typeIcons[hazard.type];
              const IconColor = typeIconColors[hazard.type];
              const riskConfig = riskLevelConfig[hazard.riskLevel];
              const statusConfig = hazardStatusConfig[hazard.status];

              return (
                <div
                  key={hazard.id}
                  className="card-base relative overflow-hidden animate-fade-in-up hover:shadow-card-hover transition-all"
                  style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                >
                  <div className={cn(
                    'absolute left-0 top-0 bottom-0 w-1',
                    hazard.riskLevel === 'high' ? 'bg-fire-500' : hazard.riskLevel === 'medium' ? 'bg-orange-500' : 'bg-yellow-500'
                  )} />

                  <div className="p-5 pl-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', IconColor)}>
                        <TypeIcon className="w-5 h-5" />
                      </div>
                      <span className={cn('badge-base', statusConfig.className, 'px-2.5 py-0.5 text-xs')}>
                        {statusConfig.text}
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="flex items-baseline gap-2 mb-1">
                        <h3 className="text-lg font-bold text-slate-800 truncate">{hazard.name}</h3>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{hazard.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <span className={cn('badge-base', riskConfig.className, 'px-2.5 py-0.5 text-xs')}>
                        {riskConfig.text}
                      </span>
                      <span className="text-xs text-slate-400">{typeLabels[hazard.type]}</span>
                    </div>

                    {hazard.description && (
                      <p className="text-sm text-slate-600 leading-relaxed mb-3 line-clamp-2">
                        {hazard.description}
                      </p>
                    )}

                    <div className="space-y-1.5 py-3 border-t border-slate-100">
                      {hazard.escapePointId && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="text-slate-500 shrink-0">关联逃生点</span>
                          <span className="text-slate-700 ml-auto">{hazard.escapePointId}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <DoorOpen className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-500 shrink-0">楼层</span>
                        <span className="text-slate-700 ml-auto">{hazard.floor} 层</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 mt-3">
                      <button
                        type="button"
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                        title="编辑"
                        onClick={() => handleOpenEditDrawer(hazard)}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className="p-2 rounded-lg text-fire-500 hover:bg-fire-50 hover:text-fire-700 transition-colors"
                        title="删除"
                        onClick={() => handleOpenDeleteModal(hazard.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        title={editingId ? '编辑危险源' : '新增危险源'}
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">
              名称 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              className={cn('input-base', formErrors.name && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              placeholder="请输入危险源名称"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {formErrors.name && <p className="mt-1 text-xs text-fire-500">{formErrors.name}</p>}
          </div>

          <div>
            <label className="label-base">类型</label>
            <select
              className="input-base"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as HazardType })}
            >
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-base">位置</label>
            <input
              type="text"
              className="input-base"
              placeholder="请输入位置"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">楼层</label>
            <input
              type="number"
              min={1}
              className="input-base"
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: Number(e.target.value) })}
            />
          </div>

          <div>
            <label className="label-base">风险等级</label>
            <select
              className="input-base"
              value={formData.riskLevel}
              onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value as HazardRiskLevel })}
            >
              <option value="high">高风险</option>
              <option value="medium">中风险</option>
              <option value="low">低风险</option>
            </select>
          </div>

          <div>
            <label className="label-base">描述</label>
            <textarea
              className="input-base min-h-[90px] resize-none"
              placeholder="请输入描述信息（选填）"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">关联逃生点ID</label>
            <input
              type="text"
              className="input-base"
              placeholder="请输入逃生地图点位ID（选填）"
              value={formData.escapePointId}
              onChange={(e) => setFormData({ ...formData, escapePointId: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">状态</label>
            <select
              className="input-base"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as HazardStatus })}
            >
              <option value="active">待处理</option>
              <option value="mitigated">已缓解</option>
              <option value="resolved">已解决</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
          <button type="button" className="btn-outline" onClick={handleCloseDrawer}>
            取消
          </button>
          <button type="button" className="btn-fire" onClick={handleSave}>
            保存
          </button>
        </div>
      </Drawer>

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
            <p>确定要删除这个危险源吗？</p>
            <p className="mt-1">删除后无法恢复。</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
