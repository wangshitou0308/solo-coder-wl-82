import { useState, useMemo } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ClipboardCheck,
  MapPin,
  ShoppingBag,
  Hourglass,
  Repeat,
  Search,
  Flame,
  Bell,
  Wind,
  Link2,
  Shield,
  Package,
  ChevronDown,
  AlertTriangle,
  Eye,
  Info,
  FileText,
  CheckCircle2,
  Wrench,
  RefreshCw
} from 'lucide-react';
import type { Equipment, EquipmentType, EquipmentStatus } from '@/types';
import { useEquipmentStore } from '@/store/equipmentStore';
import { useInspectionStore } from '@/store/inspectionStore';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import Drawer from '@/components/Drawer';
import Modal from '@/components/Modal';
import { formatDate, daysFromNow, getToday } from '@/utils/dateUtils';
import { getEquipmentStatus } from '@/utils/statusUtils';
import { cn } from '@/lib/utils';

const typeLabels: Record<EquipmentType, string> = {
  fire_extinguisher: '灭火器',
  smoke_alarm: '烟雾报警器',
  gas_alarm: '燃气报警器',
  escape_rope: '逃生绳',
  fire_blanket: '灭火毯',
  other: '其他'
};

const typeIcons: Record<EquipmentType, typeof Flame> = {
  fire_extinguisher: Flame,
  smoke_alarm: Bell,
  gas_alarm: Wind,
  escape_rope: Link2,
  fire_blanket: Shield,
  other: Package
};

const typeIconColors: Record<EquipmentType, string> = {
  fire_extinguisher: 'text-fire-600 bg-fire-50',
  smoke_alarm: 'text-safety-600 bg-safety-50',
  gas_alarm: 'text-orange-600 bg-orange-50',
  escape_rope: 'text-emerald-600 bg-emerald-50',
  fire_blanket: 'text-purple-600 bg-purple-50',
  other: 'text-slate-600 bg-slate-50'
};

const statusBarColors: Record<EquipmentStatus, string> = {
  normal: 'bg-green-500',
  warning: 'bg-orange-500',
  expired: 'bg-fire-500'
};

const categoryTabs: { key: 'all' | EquipmentType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'fire_extinguisher', label: '灭火器' },
  { key: 'smoke_alarm', label: '烟雾报警器' },
  { key: 'gas_alarm', label: '燃气报警器' },
  { key: 'escape_rope', label: '逃生绳' },
  { key: 'fire_blanket', label: '灭火毯' },
  { key: 'other', label: '其他' }
];

const statusOptions: { key: 'all' | EquipmentStatus; label: string }[] = [
  { key: 'all', label: '全部状态' },
  { key: 'normal', label: '正常' },
  { key: 'warning', label: '临期' },
  { key: 'expired', label: '过期' }
];

interface FormData {
  name: string;
  type: EquipmentType;
  model: string;
  location: string;
  purchaseDate: string;
  expireDate: string;
  checkCycleDays: number;
  lastCheckDate: string;
  notes: string;
}

const defaultFormData: FormData = {
  name: '',
  type: 'fire_extinguisher',
  model: '',
  location: '',
  purchaseDate: '',
  expireDate: '',
  checkCycleDays: 30,
  lastCheckDate: '',
  notes: ''
};

export default function EquipmentPage() {
  const { equipments, addEquipment, updateEquipment, deleteEquipment } = useEquipmentStore();
  const { inspectionRecords, deleteRecord } = useInspectionStore();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | EquipmentType>('all');
  const [activeStatus, setActiveStatus] = useState<'all' | EquipmentStatus>('all');
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingEquipment, setViewingEquipment] = useState<Equipment | null>(null);

  const filteredEquipments = useMemo(() => {
    return equipments
      .map((eq) => ({
        ...eq,
        status: getEquipmentStatus(eq.expireDate, eq.lastCheckDate, eq.checkCycleDays)
      }))
      .filter((eq) => {
        if (activeCategory !== 'all' && eq.type !== activeCategory) return false;
        if (activeStatus !== 'all' && eq.status !== activeStatus) return false;
        if (searchKeyword.trim()) {
          const keyword = searchKeyword.toLowerCase();
          return (
            eq.name.toLowerCase().includes(keyword) ||
            eq.location.toLowerCase().includes(keyword) ||
            eq.model.toLowerCase().includes(keyword)
          );
        }
        return true;
      });
  }, [equipments, activeCategory, activeStatus, searchKeyword]);

  const handleOpenAddDrawer = () => {
    setEditingId(null);
    setFormData({ ...defaultFormData, purchaseDate: getToday(), lastCheckDate: getToday() });
    setFormErrors({});
    setDrawerOpen(true);
  };

  const handleOpenEditDrawer = (equipment: Equipment) => {
    setEditingId(equipment.id);
    setFormData({
      name: equipment.name,
      type: equipment.type,
      model: equipment.model,
      location: equipment.location,
      purchaseDate: equipment.purchaseDate,
      expireDate: equipment.expireDate,
      checkCycleDays: equipment.checkCycleDays,
      lastCheckDate: equipment.lastCheckDate,
      notes: equipment.notes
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
    if (!formData.name.trim()) errors.name = '请输入器材名称';
    if (!formData.location.trim()) errors.location = '请输入放置位置';
    if (!formData.expireDate) errors.expireDate = '请选择有效期限';
    if (formData.checkCycleDays <= 0) errors.checkCycleDays = '检查周期必须大于0';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const equipmentData = {
      name: formData.name.trim(),
      type: formData.type,
      model: formData.model.trim(),
      location: formData.location.trim(),
      purchaseDate: formData.purchaseDate || getToday(),
      expireDate: formData.expireDate,
      checkCycleDays: Number(formData.checkCycleDays),
      lastCheckDate: formData.lastCheckDate || getToday(),
      status: 'normal' as EquipmentStatus,
      notes: formData.notes.trim()
    };

    if (editingId) {
      updateEquipment(editingId, equipmentData);
    } else {
      addEquipment(equipmentData);
    }

    handleCloseDrawer();
  };

  const handleOpenDeleteModal = (id: string) => {
    setDeletingId(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;

    const relatedRecords = inspectionRecords.filter((r) => r.equipmentId === deletingId);
    relatedRecords.forEach((r) => deleteRecord(r.id));

    deleteEquipment(deletingId);
    setDeletingId(null);
  };

  const handleOpenDetail = (equipment: Equipment) => {
    setViewingEquipment(equipment);
    setDetailModalOpen(true);
  };

  const equipmentRecords = useMemo(() => {
    if (!viewingEquipment) return [];
    return inspectionRecords
      .filter((r) => r.equipmentId === viewingEquipment.id)
      .sort((a, b) => new Date(b.checkDate).getTime() - new Date(a.checkDate).getTime());
  }, [viewingEquipment, inspectionRecords]);

  const getExpireTextClass = (expireDate: string): string => {
    const days = daysFromNow(expireDate);
    if (days < 0) return 'text-fire-600 font-medium';
    if (days <= 30) return 'text-orange-600 font-medium';
    return 'text-slate-600';
  };

  const currentStatusLabel = statusOptions.find((s) => s.key === activeStatus)?.label || '全部状态';

  return (
    <div className="min-h-full">
      <PageHeader
        title="消防器材管理"
        description="管理家中各类消防器材的基本信息、有效期与检查周期"
        actions={
          <button type="button" className="btn-fire" onClick={handleOpenAddDrawer}>
            <Plus className="w-4 h-4" />
            新增器材
          </button>
        }
      />

      <div className="space-y-4">
        <div className="card-base p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                className="input-base pl-9"
                placeholder="搜索器材名称、位置、型号"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>

            <div className="relative w-full sm:w-40">
              <button
                type="button"
                className="input-base flex items-center justify-between text-left"
                onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
              >
                <span className="text-slate-700">{currentStatusLabel}</span>
                <ChevronDown className={cn('w-4 h-4 text-slate-400 transition-transform', statusDropdownOpen && 'rotate-180')} />
              </button>
              {statusDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-slate-200 shadow-lg z-10 overflow-hidden">
                  {statusOptions.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      className={cn(
                        'w-full px-3 py-2 text-sm text-left transition-colors',
                        activeStatus === option.key
                          ? 'bg-safety-50 text-safety-700'
                          : 'text-slate-700 hover:bg-slate-50'
                      )}
                      onClick={() => {
                        setActiveStatus(option.key);
                        setStatusDropdownOpen(false);
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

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

        {filteredEquipments.length === 0 ? (
          <div className="card-base py-20 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm">暂无数据</p>
            <button type="button" className="btn-fire mt-4" onClick={handleOpenAddDrawer}>
              <Plus className="w-4 h-4" />
              添加第一个器材
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredEquipments.map((equipment, index) => {
              const TypeIcon = typeIcons[equipment.type];
              const IconColor = typeIconColors[equipment.type];
              const BarColor = statusBarColors[equipment.status];
              const expireDays = daysFromNow(equipment.expireDate);

              return (
                <div
                  key={equipment.id}
                  className="card-base relative overflow-hidden animate-fade-in-up cursor-pointer hover:shadow-card-hover transition-all"
                  style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                  onClick={() => handleOpenDetail(equipment)}
                >
                  <div className={cn('absolute left-0 top-0 bottom-0 w-1', BarColor)} />

                  <div className="p-5 pl-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', IconColor)}>
                        <TypeIcon className="w-5 h-5" />
                      </div>
                      <StatusBadge status={equipment.status} type="equipment" size="sm" />
                    </div>

                    <div className="mb-4">
                      <div className="flex items-baseline gap-2 mb-1">
                        <h3 className="text-lg font-bold text-slate-800 truncate">{equipment.name}</h3>
                        {equipment.model && (
                          <span className="text-xs text-slate-400 truncate">{equipment.model}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{equipment.location}</span>
                      </div>
                    </div>

                    <div className="space-y-2 py-3 border-y border-slate-100">
                      <div className="flex items-center gap-2 text-sm">
                        <ShoppingBag className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-500 shrink-0">购买日期</span>
                        <span className="text-slate-700 ml-auto">{formatDate(equipment.purchaseDate)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Hourglass className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-500 shrink-0">有效期</span>
                        <span className={cn('ml-auto', getExpireTextClass(equipment.expireDate))}>
                          {formatDate(equipment.expireDate)}
                          {expireDays < 0 && ` (已过期${-expireDays}天)`}
                          {expireDays >= 0 && expireDays <= 30 && ` (剩余${expireDays}天)`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Repeat className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-500 shrink-0">检查周期</span>
                        <span className="text-slate-700 ml-auto">每{equipment.checkCycleDays}天</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 text-sm text-safety-600 hover:text-safety-700 font-medium"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(equipment);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                        查看详情
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          title="编辑"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditDrawer(equipment);
                          }}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          className="p-2 rounded-lg text-fire-500 hover:bg-fire-50 hover:text-fire-700 transition-colors"
                          title="删除"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDeleteModal(equipment.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          className="p-2 rounded-lg text-safety-600 hover:bg-safety-50 transition-colors"
                          title="快速检查"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ClipboardCheck className="w-4 h-4" />
                        </button>
                      </div>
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
        title={editingId ? '编辑器材' : '新增器材'}
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">
              器材名称 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              className={cn('input-base', formErrors.name && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              placeholder="请输入器材名称"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {formErrors.name && <p className="mt-1 text-xs text-fire-500">{formErrors.name}</p>}
          </div>

          <div>
            <label className="label-base">器材类型</label>
            <select
              className="input-base"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as EquipmentType })}
            >
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-base">型号规格</label>
            <input
              type="text"
              className="input-base"
              placeholder="请输入型号规格（选填）"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">
              放置位置 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              className={cn('input-base', formErrors.location && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              placeholder="请输入放置位置"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
            {formErrors.location && <p className="mt-1 text-xs text-fire-500">{formErrors.location}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-base">购买日期</label>
              <input
                type="date"
                className="input-base"
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">
                有效期限 <span className="text-fire-500">*</span>
              </label>
              <input
                type="date"
                className={cn('input-base', formErrors.expireDate && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
                value={formData.expireDate}
                onChange={(e) => setFormData({ ...formData, expireDate: e.target.value })}
              />
              {formErrors.expireDate && <p className="mt-1 text-xs text-fire-500">{formErrors.expireDate}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-base">检查周期（天）</label>
              <input
                type="number"
                min={1}
                className={cn('input-base', formErrors.checkCycleDays && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
                value={formData.checkCycleDays}
                onChange={(e) => setFormData({ ...formData, checkCycleDays: Number(e.target.value) })}
              />
              {formErrors.checkCycleDays && <p className="mt-1 text-xs text-fire-500">{formErrors.checkCycleDays}</p>}
            </div>
            <div>
              <label className="label-base">上次检查日期</label>
              <input
                type="date"
                className="input-base"
                value={formData.lastCheckDate}
                onChange={(e) => setFormData({ ...formData, lastCheckDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label-base">备注</label>
            <textarea
              className="input-base min-h-[90px] resize-none"
              placeholder="请输入备注信息（选填）"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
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
            <p>确定要删除这个器材吗？</p>
            <p className="mt-1">相关检查记录也会一并删除。</p>
          </div>
        </div>
      </Modal>

      <Modal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="器材详情"
        confirmText="编辑"
        cancelText="关闭"
        onConfirm={() => {
          if (viewingEquipment) {
            setDetailModalOpen(false);
            handleOpenEditDrawer(viewingEquipment);
          }
        }}
      >
        {viewingEquipment && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-start gap-3">
                <div className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center shrink-0',
                  typeIconColors[viewingEquipment.type]
                )}>
                  {(() => {
                    const Icon = typeIcons[viewingEquipment.type];
                    return <Icon className="w-7 h-7" />;
                  })()}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-slate-800">{viewingEquipment.name}</h3>
                    <StatusBadge status={viewingEquipment.status} type="equipment" size="md" />
                  </div>
                  <p className="text-sm text-slate-500">
                    {typeLabels[viewingEquipment.type]}
                    {viewingEquipment.model && ` · ${viewingEquipment.model}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">放置位置</p>
                  <p className="text-sm text-slate-700 font-medium">{viewingEquipment.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShoppingBag className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">购买日期</p>
                  <p className="text-sm text-slate-700 font-medium">{formatDate(viewingEquipment.purchaseDate)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Hourglass className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">有效期限</p>
                  <p className={cn(
                    'text-sm font-medium',
                    getExpireTextClass(viewingEquipment.expireDate)
                  )}>
                    {formatDate(viewingEquipment.expireDate)}
                    {(() => {
                      const days = daysFromNow(viewingEquipment.expireDate);
                      if (days < 0) return ` (已过期${-days}天)`;
                      if (days <= 30) return ` (剩余${days}天)`;
                      return '';
                    })()}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Repeat className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400">检查周期</p>
                  <p className="text-sm text-slate-700 font-medium">每 {viewingEquipment.checkCycleDays} 天</p>
                </div>
              </div>
            </div>

            {viewingEquipment.notes && (
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Info className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-medium text-slate-500">备注信息</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {viewingEquipment.notes}
                </p>
              </div>
            )}

            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <FileText className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-semibold text-slate-700">
                  历史检查记录
                </span>
                <span className="text-xs text-slate-400">
                  共 {equipmentRecords.length} 条
                </span>
              </div>

              {equipmentRecords.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-sm rounded-lg border border-dashed border-slate-200">
                  暂无检查记录
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {equipmentRecords.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                        record.result === 'pass'
                          ? 'bg-green-100 text-green-600'
                          : record.result === 'maintenance'
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-safety-100 text-safety-600'
                      )}>
                        {record.result === 'pass' ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : record.result === 'maintenance' ? (
                          <Wrench className="w-4 h-4" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <StatusBadge status={record.result} type="check" size="sm" />
                          <span className="text-xs text-slate-400">
                            {formatDate(record.checkDate)}
                          </span>
                        </div>
                        {record.notes && (
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {record.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
