import { useState, useMemo } from 'react';
import {
  FileText,
  Image,
  BookOpen,
  Award,
  Camera,
  Plus,
  Trash2,
  Eye,
  ShoppingCart,
  DollarSign,
  Package
} from 'lucide-react';
import type { SafetyArchive, ProcurementSuggestion, ProcurementStatus } from '@/types';
import { useSafetyArchiveStore } from '@/store/safetyArchiveStore';
import { useEquipmentStore } from '@/store/equipmentStore';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import { formatDate, getToday, daysFromNow } from '@/utils/dateUtils';
import { getEquipmentStatus } from '@/utils/statusUtils';
import { cn } from '@/lib/utils';

type ArchiveType = SafetyArchive['type'];

const typeLabels: Record<ArchiveType, string> = {
  purchase_receipt: '购买凭证',
  maintenance_photo: '维保照片',
  manual: '说明书',
  certificate: '合格证',
  inspection_photo: '检测照片'
};

const typeIcons: Record<ArchiveType, typeof FileText> = {
  purchase_receipt: FileText,
  maintenance_photo: Camera,
  manual: BookOpen,
  certificate: Award,
  inspection_photo: Image
};

const typeIconColors: Record<ArchiveType, string> = {
  purchase_receipt: 'text-blue-600 bg-blue-50',
  maintenance_photo: 'text-orange-600 bg-orange-50',
  manual: 'text-emerald-600 bg-emerald-50',
  certificate: 'text-purple-600 bg-purple-50',
  inspection_photo: 'text-safety-600 bg-safety-50'
};

const docTypeTabs: { key: 'all' | ArchiveType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'purchase_receipt', label: '购买凭证' },
  { key: 'maintenance_photo', label: '维保照片' },
  { key: 'manual', label: '说明书' },
  { key: 'certificate', label: '合格证' },
  { key: 'inspection_photo', label: '检测照片' }
];

const procurementStatusLabels: Record<ProcurementStatus, string> = {
  suggested: '建议采购',
  budgeted: '已预算',
  purchased: '已购买',
  disposed: '已处置'
};

const procurementStatusColors: Record<ProcurementStatus, string> = {
  suggested: 'bg-blue-100 text-blue-700',
  budgeted: 'bg-yellow-100 text-yellow-700',
  purchased: 'bg-green-100 text-green-700',
  disposed: 'bg-slate-100 text-slate-700'
};

const procurementStatusOrder: ProcurementStatus[] = ['suggested', 'budgeted', 'purchased', 'disposed'];

interface ArchiveFormData {
  equipmentId: string;
  type: ArchiveType;
  name: string;
  description: string;
  fileName: string;
  uploadDate: string;
}

const defaultArchiveForm: ArchiveFormData = {
  equipmentId: '',
  type: 'purchase_receipt',
  name: '',
  description: '',
  fileName: '',
  uploadDate: ''
};

interface ProcurementFormData {
  equipmentId: string;
  equipmentName: string;
  reason: string;
  budget: number;
}

const defaultProcurementForm: ProcurementFormData = {
  equipmentId: '',
  equipmentName: '',
  reason: '',
  budget: 0
};

type TabKey = 'archive' | 'procurement';

const mainTabs: { key: TabKey; label: string }[] = [
  { key: 'archive', label: '安全档案' },
  { key: 'procurement', label: '采购建议' }
];

export default function SafetyArchivePage() {
  const { archives, addArchive, deleteArchive, procurements, addProcurement, updateProcurement } = useSafetyArchiveStore();
  const { equipments } = useEquipmentStore();

  const [activeTab, setActiveTab] = useState<TabKey>('archive');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [activeDocType, setActiveDocType] = useState<'all' | ArchiveType>('all');

  const [addArchiveModalOpen, setAddArchiveModalOpen] = useState(false);
  const [archiveForm, setArchiveForm] = useState<ArchiveFormData>(defaultArchiveForm);
  const [archiveFormErrors, setArchiveFormErrors] = useState<Partial<Record<keyof ArchiveFormData, string>>>({});

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [addProcurementModalOpen, setAddProcurementModalOpen] = useState(false);
  const [procurementForm, setProcurementForm] = useState<ProcurementFormData>(defaultProcurementForm);
  const [procurementFormErrors, setProcurementFormErrors] = useState<Partial<Record<keyof ProcurementFormData, string>>>({});

  const [viewArchiveModalOpen, setViewArchiveModalOpen] = useState(false);
  const [viewingArchive, setViewingArchive] = useState<SafetyArchive | null>(null);

  const filteredArchives = useMemo(() => {
    return archives.filter((arc) => {
      if (equipmentFilter !== 'all' && arc.equipmentId !== equipmentFilter) return false;
      if (activeDocType !== 'all' && arc.type !== activeDocType) return false;
      return true;
    });
  }, [archives, equipmentFilter, activeDocType]);

  const getEquipmentName = (equipmentId: string): string => {
    const eq = equipments.find((e) => e.id === equipmentId);
    return eq ? eq.name : '未知器材';
  };

  const handleOpenAddArchiveModal = () => {
    setArchiveForm({ ...defaultArchiveForm, uploadDate: getToday() });
    setArchiveFormErrors({});
    setAddArchiveModalOpen(true);
  };

  const validateArchiveForm = (): boolean => {
    const errors: Partial<Record<keyof ArchiveFormData, string>> = {};
    if (!archiveForm.equipmentId) errors.equipmentId = '请选择关联器材';
    if (!archiveForm.name.trim()) errors.name = '请输入档案名称';
    if (!archiveForm.fileName.trim()) errors.fileName = '请输入文件名';
    setArchiveFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveArchive = () => {
    if (!validateArchiveForm()) return;
    addArchive({
      equipmentId: archiveForm.equipmentId,
      type: archiveForm.type,
      name: archiveForm.name.trim(),
      description: archiveForm.description.trim(),
      fileName: archiveForm.fileName.trim(),
      fileUrl: `/uploads/${archiveForm.fileName.trim()}`,
      uploadDate: archiveForm.uploadDate || getToday()
    });
    setAddArchiveModalOpen(false);
  };

  const handleOpenDeleteModal = (id: string) => {
    setDeletingId(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;
    deleteArchive(deletingId);
    setDeletingId(null);
  };

  const handleOpenViewArchive = (archive: SafetyArchive) => {
    setViewingArchive(archive);
    setViewArchiveModalOpen(true);
  };

  const handleGenerateSuggestions = () => {
    const existingIds = new Set(procurements.map((p) => p.equipmentId));
    equipments.forEach((eq) => {
      const status = getEquipmentStatus(eq.expireDate, eq.lastCheckDate, eq.checkCycleDays);
      if ((status === 'expired' || status === 'warning') && !existingIds.has(eq.id)) {
        const expireDays = daysFromNow(eq.expireDate);
        const reason = status === 'expired'
          ? `${eq.name} 已过期${-expireDays}天，需立即更换`
          : `${eq.name} 将在${expireDays}天后过期，建议提前采购`;
        addProcurement({
          equipmentId: eq.id,
          equipmentName: eq.name,
          reason,
          budget: 0,
          status: 'suggested',
          oldEquipmentDisposal: '',
          purchaseDate: ''
        });
      }
    });
  };

  const handleOpenAddProcurementModal = () => {
    setProcurementForm(defaultProcurementForm);
    setProcurementFormErrors({});
    setAddProcurementModalOpen(true);
  };

  const validateProcurementForm = (): boolean => {
    const errors: Partial<Record<keyof ProcurementFormData, string>> = {};
    if (!procurementForm.equipmentId) errors.equipmentId = '请选择关联器材';
    if (!procurementForm.reason.trim()) errors.reason = '请输入采购原因';
    setProcurementFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveProcurement = () => {
    if (!validateProcurementForm()) return;
    const eqName = procurementForm.equipmentName || getEquipmentName(procurementForm.equipmentId);
    addProcurement({
      equipmentId: procurementForm.equipmentId,
      equipmentName: eqName,
      reason: procurementForm.reason.trim(),
      budget: procurementForm.budget,
      status: 'suggested',
      oldEquipmentDisposal: '',
      purchaseDate: ''
    });
    setAddProcurementModalOpen(false);
  };

  const handleProcurementStatusChange = (id: string, currentStatus: ProcurementStatus) => {
    const currentIndex = procurementStatusOrder.indexOf(currentStatus);
    if (currentIndex < procurementStatusOrder.length - 1) {
      const nextStatus = procurementStatusOrder[currentIndex + 1];
      const updates: Partial<ProcurementSuggestion> = { status: nextStatus };
      if (nextStatus === 'purchased') {
        updates.purchaseDate = getToday();
      }
      updateProcurement(id, updates);
    }
  };

  return (
    <div className="min-h-full">
      <PageHeader
        title="安全档案管理"
        description="管理消防器材的安全档案与采购建议"
        actions={
          <div className="flex items-center gap-2">
            {activeTab === 'archive' && (
              <button type="button" className="btn-fire" onClick={handleOpenAddArchiveModal}>
                <Plus className="w-4 h-4" />
                新增档案
              </button>
            )}
            {activeTab === 'procurement' && (
              <>
                <button type="button" className="btn-outline" onClick={handleGenerateSuggestions}>
                  <ShoppingCart className="w-4 h-4" />
                  自动生成建议
                </button>
                <button type="button" className="btn-fire" onClick={handleOpenAddProcurementModal}>
                  <Plus className="w-4 h-4" />
                  新增建议
                </button>
              </>
            )}
          </div>
        }
      />

      <div className="space-y-4">
        <div className="card-base p-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {mainTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                  activeTab === tab.key
                    ? 'bg-fire-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'archive' && (
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="w-full sm:w-60">
                <select
                  className="input-base"
                  value={equipmentFilter}
                  onChange={(e) => setEquipmentFilter(e.target.value)}
                >
                  <option value="all">全部器材</option>
                  {equipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>{eq.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {docTypeTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
                      activeDocType === tab.key
                        ? 'bg-safety-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    )}
                    onClick={() => setActiveDocType(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {activeTab === 'archive' && (
          filteredArchives.length === 0 ? (
            <div className="card-base py-20 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-500 text-sm">暂无档案数据</p>
              <button type="button" className="btn-fire mt-4" onClick={handleOpenAddArchiveModal}>
                <Plus className="w-4 h-4" />
                添加第一个档案
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredArchives.map((archive, index) => {
                const TypeIcon = typeIcons[archive.type];
                const IconColor = typeIconColors[archive.type];
                return (
                  <div
                    key={archive.id}
                    className="card-base relative overflow-hidden animate-fade-in-up hover:shadow-card-hover transition-all"
                    style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', IconColor)}>
                          <TypeIcon className="w-5 h-5" />
                        </div>
                        <span className={cn('px-2.5 py-0.5 text-xs font-medium rounded-full', IconColor)}>
                          {typeLabels[archive.type]}
                        </span>
                      </div>

                      <div className="mb-4">
                        <h3 className="text-lg font-bold text-slate-800 truncate mb-1">{archive.name}</h3>
                        {archive.description && (
                          <p className="text-sm text-slate-500 line-clamp-2">{archive.description}</p>
                        )}
                      </div>

                      <div className="space-y-2 py-3 border-y border-slate-100">
                        <div className="flex items-center gap-2 text-sm">
                          <Package className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="text-slate-500 shrink-0">关联器材</span>
                          <span className="text-slate-700 ml-auto truncate">{getEquipmentName(archive.equipmentId)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="text-slate-500 shrink-0">上传日期</span>
                          <span className="text-slate-700 ml-auto">{formatDate(archive.uploadDate)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 text-sm text-safety-600 hover:text-safety-700 font-medium"
                          onClick={() => handleOpenViewArchive(archive)}
                        >
                          <Eye className="w-4 h-4" />
                          查看
                        </button>
                        <button
                          type="button"
                          className="p-2 rounded-lg text-fire-500 hover:bg-fire-50 hover:text-fire-700 transition-colors"
                          title="删除"
                          onClick={() => handleOpenDeleteModal(archive.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {activeTab === 'procurement' && (
          procurements.length === 0 ? (
            <div className="card-base py-20 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <ShoppingCart className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-500 text-sm">暂无采购建议</p>
              <button type="button" className="btn-fire mt-4" onClick={handleGenerateSuggestions}>
                <ShoppingCart className="w-4 h-4" />
                自动生成建议
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {procurements.map((proc, index) => (
                <div
                  key={proc.id}
                  className="card-base relative overflow-hidden animate-fade-in-up hover:shadow-card-hover transition-all"
                  style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-fire-50 text-fire-600">
                          <ShoppingCart className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-800 truncate">{proc.equipmentName}</h3>
                        </div>
                      </div>
                      <span className={cn('px-2.5 py-0.5 text-xs font-medium rounded-full shrink-0', procurementStatusColors[proc.status])}>
                        {procurementStatusLabels[proc.status]}
                      </span>
                    </div>

                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{proc.reason}</p>

                    <div className="space-y-2 py-3 border-y border-slate-100">
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-500 shrink-0">预算金额</span>
                        <input
                          type="number"
                          min={0}
                          className="input-base py-1 text-sm w-24 ml-auto"
                          value={proc.budget || ''}
                          placeholder="0"
                          onChange={(e) => updateProcurement(proc.id, { budget: Number(e.target.value) || 0 })}
                        />
                      </div>
                      {proc.purchaseDate && (
                        <div className="flex items-center gap-2 text-sm">
                          <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="text-slate-500 shrink-0">购买日期</span>
                          <span className="text-slate-700 ml-auto">{formatDate(proc.purchaseDate)}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3">
                      <label className="text-xs text-slate-500 mb-1 block">旧器材处置方式</label>
                      <textarea
                        className="input-base min-h-[60px] resize-none text-sm"
                        placeholder="请输入旧器材处置方式"
                        value={proc.oldEquipmentDisposal}
                        onChange={(e) => updateProcurement(proc.id, { oldEquipmentDisposal: e.target.value })}
                      />
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <StatusBadge status={proc.status} type="equipment" size="sm" />
                      {proc.status !== 'disposed' && (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 text-sm text-safety-600 hover:text-safety-700 font-medium"
                          onClick={() => handleProcurementStatusChange(proc.id, proc.status)}
                        >
                          <Eye className="w-4 h-4" />
                          {proc.status === 'suggested' ? '标记已预算' : proc.status === 'budgeted' ? '标记已购买' : '标记已处置'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <Modal
        open={addArchiveModalOpen}
        onClose={() => setAddArchiveModalOpen(false)}
        title="新增安全档案"
        onConfirm={handleSaveArchive}
        confirmText="保存"
        cancelText="取消"
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">
              关联器材 <span className="text-fire-500">*</span>
            </label>
            <select
              className={cn('input-base', archiveFormErrors.equipmentId && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              value={archiveForm.equipmentId}
              onChange={(e) => setArchiveForm({ ...archiveForm, equipmentId: e.target.value })}
            >
              <option value="">请选择器材</option>
              {equipments.map((eq) => (
                <option key={eq.id} value={eq.id}>{eq.name}</option>
              ))}
            </select>
            {archiveFormErrors.equipmentId && <p className="mt-1 text-xs text-fire-500">{archiveFormErrors.equipmentId}</p>}
          </div>

          <div>
            <label className="label-base">文档类型</label>
            <select
              className="input-base"
              value={archiveForm.type}
              onChange={(e) => setArchiveForm({ ...archiveForm, type: e.target.value as ArchiveType })}
            >
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-base">
              档案名称 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              className={cn('input-base', archiveFormErrors.name && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              placeholder="请输入档案名称"
              value={archiveForm.name}
              onChange={(e) => setArchiveForm({ ...archiveForm, name: e.target.value })}
            />
            {archiveFormErrors.name && <p className="mt-1 text-xs text-fire-500">{archiveFormErrors.name}</p>}
          </div>

          <div>
            <label className="label-base">描述</label>
            <textarea
              className="input-base min-h-[90px] resize-none"
              placeholder="请输入描述信息（选填）"
              value={archiveForm.description}
              onChange={(e) => setArchiveForm({ ...archiveForm, description: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">
              文件名 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              className={cn('input-base', archiveFormErrors.fileName && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              placeholder="请输入文件名（模拟上传）"
              value={archiveForm.fileName}
              onChange={(e) => setArchiveForm({ ...archiveForm, fileName: e.target.value })}
            />
            {archiveFormErrors.fileName && <p className="mt-1 text-xs text-fire-500">{archiveFormErrors.fileName}</p>}
          </div>

          <div>
            <label className="label-base">上传日期</label>
            <input
              type="date"
              className="input-base"
              value={archiveForm.uploadDate}
              onChange={(e) => setArchiveForm({ ...archiveForm, uploadDate: e.target.value })}
            />
          </div>
        </div>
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
            <Trash2 className="w-5 h-5 text-fire-600" />
          </div>
          <div className="text-sm text-slate-600 leading-relaxed">
            <p>确定要删除这个档案吗？</p>
            <p className="mt-1">此操作不可撤销。</p>
          </div>
        </div>
      </Modal>

      <Modal
        open={viewArchiveModalOpen}
        onClose={() => setViewArchiveModalOpen(false)}
        title="档案详情"
        confirmText="关闭"
        cancelText="关闭"
        onConfirm={() => setViewArchiveModalOpen(false)}
      >
        {viewingArchive && (() => {
          const TypeIcon = typeIcons[viewingArchive.type];
          const IconColor = typeIconColors[viewingArchive.type];
          return (
            <div className="space-y-5">
              <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
                <div className={cn('w-14 h-14 rounded-xl flex items-center justify-center shrink-0', IconColor)}>
                  <TypeIcon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-1">{viewingArchive.name}</h3>
                  <span className={cn('px-2.5 py-0.5 text-xs font-medium rounded-full', IconColor)}>
                    {typeLabels[viewingArchive.type]}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-2">
                  <Package className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">关联器材</p>
                    <p className="text-sm text-slate-700 font-medium">{getEquipmentName(viewingArchive.equipmentId)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">上传日期</p>
                    <p className="text-sm text-slate-700 font-medium">{formatDate(viewingArchive.uploadDate)}</p>
                  </div>
                </div>
              </div>

              {viewingArchive.description && (
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                  <p className="text-xs font-medium text-slate-500 mb-1.5">描述信息</p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {viewingArchive.description}
                  </p>
                </div>
              )}

              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <p className="text-xs font-medium text-slate-500 mb-1.5">文件信息</p>
                <p className="text-sm text-slate-700">{viewingArchive.fileName}</p>
              </div>
            </div>
          );
        })()}
      </Modal>

      <Modal
        open={addProcurementModalOpen}
        onClose={() => setAddProcurementModalOpen(false)}
        title="新增采购建议"
        onConfirm={handleSaveProcurement}
        confirmText="保存"
        cancelText="取消"
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">
              关联器材 <span className="text-fire-500">*</span>
            </label>
            <select
              className={cn('input-base', procurementFormErrors.equipmentId && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              value={procurementForm.equipmentId}
              onChange={(e) => {
                const eq = equipments.find((item) => item.id === e.target.value);
                setProcurementForm({
                  ...procurementForm,
                  equipmentId: e.target.value,
                  equipmentName: eq ? eq.name : ''
                });
              }}
            >
              <option value="">请选择器材</option>
              {equipments.map((eq) => (
                <option key={eq.id} value={eq.id}>{eq.name}</option>
              ))}
            </select>
            {procurementFormErrors.equipmentId && <p className="mt-1 text-xs text-fire-500">{procurementFormErrors.equipmentId}</p>}
          </div>

          <div>
            <label className="label-base">
              采购原因 <span className="text-fire-500">*</span>
            </label>
            <textarea
              className={cn('input-base min-h-[90px] resize-none', procurementFormErrors.reason && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              placeholder="请输入采购原因"
              value={procurementForm.reason}
              onChange={(e) => setProcurementForm({ ...procurementForm, reason: e.target.value })}
            />
            {procurementFormErrors.reason && <p className="mt-1 text-xs text-fire-500">{procurementFormErrors.reason}</p>}
          </div>

          <div>
            <label className="label-base">预算金额</label>
            <input
              type="number"
              min={0}
              className="input-base"
              placeholder="请输入预算金额"
              value={procurementForm.budget || ''}
              onChange={(e) => setProcurementForm({ ...procurementForm, budget: Number(e.target.value) || 0 })}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
