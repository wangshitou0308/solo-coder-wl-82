import { useState, useMemo } from 'react';
import {
  Plus,
  Flame,
  MapPin,
  Edit,
  Trash2,
  Calendar,
  Home,
  Droplets,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  Gauge
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import Empty from '@/components/Empty';
import { useGasStore } from '@/store/gasStore';
import type { GasValve, GasInspection } from '@/types';
import { formatDate, getToday } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

interface ValveFormData {
  name: string;
  location: string;
  pipeRoute: string;
  lastInspection: string;
  cycleDays: number;
  status: GasValve['status'];
  notes: string;
}

interface InspectionFormData {
  inspectDate: string;
  result: string;
  inspector: string;
  notes: string;
}

const statusIndicatorMap: Record<string, { color: string; animation: string; dot: string }> = {
  normal: {
    color: 'text-green-500',
    animation: 'blink-green',
    dot: 'bg-green-500'
  },
  pending: {
    color: 'text-yellow-500',
    animation: 'blink-yellow',
    dot: 'bg-yellow-500'
  },
  repair: {
    color: 'text-fire-500',
    animation: 'pulse-danger',
    dot: 'bg-fire-500'
  }
};

const resultColorMap: Record<string, string> = {
  合格: 'bg-green-100 text-green-700',
  不合格: 'bg-fire-100 text-fire-700',
  需关注: 'bg-yellow-100 text-yellow-700',
  正常: 'bg-green-100 text-green-700',
  需维修: 'bg-fire-100 text-fire-700'
};

export default function GasSafetyPage() {
  const {
    gasValves,
    gasInspections,
    addValve,
    updateValve,
    deleteValve,
    addInspection,
    deleteInspection
  } = useGasStore();

  const [valveModalOpen, setValveModalOpen] = useState(false);
  const [inspectionModalOpen, setInspectionModalOpen] = useState(false);
  const [editingValve, setEditingValve] = useState<GasValve | null>(null);
  const [inspectingValve, setInspectingValve] = useState<GasValve | null>(null);

  const [valveForm, setValveForm] = useState<ValveFormData>({
    name: '',
    location: '',
    pipeRoute: '',
    lastInspection: getToday(),
    cycleDays: 90,
    status: 'normal',
    notes: ''
  });

  const [inspectionForm, setInspectionForm] = useState<InspectionFormData>({
    inspectDate: getToday(),
    result: '合格',
    inspector: '',
    notes: ''
  });

  const sortedInspections = useMemo(() => {
    return [...gasInspections].sort((a, b) =>
      b.inspectDate.localeCompare(a.inspectDate)
    );
  }, [gasInspections]);

  const getValveName = (valveId: string) => {
    return gasValves.find((v) => v.id === valveId)?.name || '未知阀门';
  };

  const handleOpenValveModal = (valve?: GasValve) => {
    if (valve) {
      setEditingValve(valve);
      setValveForm({
        name: valve.name,
        location: valve.location,
        pipeRoute: valve.pipeRoute,
        lastInspection: valve.lastInspection,
        cycleDays: valve.cycleDays,
        status: valve.status,
        notes: valve.notes
      });
    } else {
      setEditingValve(null);
      setValveForm({
        name: '',
        location: '',
        pipeRoute: '',
        lastInspection: getToday(),
        cycleDays: 90,
        status: 'normal',
        notes: ''
      });
    }
    setValveModalOpen(true);
  };

  const handleSubmitValve = () => {
    if (!valveForm.name.trim() || !valveForm.location.trim()) {
      return;
    }
    if (editingValve) {
      updateValve(editingValve.id, valveForm);
    } else {
      addValve(valveForm);
    }
    setValveModalOpen(false);
  };

  const handleOpenInspectionModal = (valve: GasValve) => {
    setInspectingValve(valve);
    setInspectionForm({
      inspectDate: getToday(),
      result: '合格',
      inspector: '',
      notes: ''
    });
    setInspectionModalOpen(true);
  };

  const handleSubmitInspection = () => {
    if (!inspectingValve) return;

    addInspection({
      valveId: inspectingValve.id,
      ...inspectionForm
    });

    let newStatus: GasValve['status'] = 'normal';
    if (inspectionForm.result === '不合格') {
      newStatus = 'repair';
    } else if (inspectionForm.result === '需关注' || inspectionForm.result === '需维修') {
      newStatus = 'pending';
    }

    updateValve(inspectingValve.id, {
      lastInspection: inspectionForm.inspectDate,
      status: newStatus
    });

    setInspectionModalOpen(false);
  };

  const handleDeleteValve = (id: string) => {
    if (window.confirm('确定要删除这个阀门吗？相关的检测记录也会保留。')) {
      deleteValve(id);
    }
  };

  const handleDeleteInspection = (id: string) => {
    if (window.confirm('确定要删除这条检测记录吗？')) {
      deleteInspection(id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="燃气安全管理"
        description="记录家庭燃气管道、阀门位置与定期检测情况，确保用气安全"
        actions={
          <button
            type="button"
            onClick={() => handleOpenValveModal()}
            className="btn-fire"
          >
            <Plus className="w-4 h-4" />
            新增阀门
          </button>
        }
      />

      <section style={{ animation: 'fadeInUp 0.4s ease-out' }}>
        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-safety-50 flex items-center justify-center">
                <Gauge className="w-5 h-5 text-safety-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">燃气管道布局图</h2>
                <p className="text-sm text-slate-500">共 {gasValves.length} 个阀门，点击卡片查看详情</p>
              </div>
            </div>
          </div>

          <div className="relative w-full bg-slate-50 rounded-xl p-8 overflow-x-auto">
            <svg viewBox="0 0 900 340" className="w-full min-w-[700px]">
              <defs>
                <linearGradient id="pipeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.9" />
                </linearGradient>
                <filter id="pipeShadow" x="-20%" y="-50%" width="140%" height="200%">
                  <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.15" />
                </filter>
              </defs>

              <rect x="20" y="15" width="860" height="310" rx="12" fill="#FAFBFC" stroke="#E2E8F0" strokeWidth="1" />

              <rect x="10" y="38" width="80" height="26" rx="6" fill="#10B981" opacity="0.15" />
              <text x="50" y="56" textAnchor="middle" fontSize="12" fill="#059669" fontWeight="600">燃气入户</text>

              <line x1="90" y1="51" x2="880" y2="51" stroke="url(#pipeGradient)" strokeWidth="10" strokeLinecap="round" filter="url(#pipeShadow)" />
              <circle cx="95" cy="51" r="6" fill="#10B981" />

              {gasValves.slice(0, 3).map((valve, idx) => {
                const baseX = 200 + idx * 260;
                const branchY = 51;
                const valveY = 130;
                const indicator = statusIndicatorMap[valve.status];

                return (
                  <g key={valve.id}>
                    <line x1={baseX} y1={branchY} x2={baseX} y2={valveY - 25} stroke="#34D399" strokeWidth="5" strokeLinecap="round" />
                    <line x1={baseX} y1={branchY} x2={baseX} y2={valveY - 25} stroke="#6EE7B7" strokeWidth="2" strokeLinecap="round" />

                    <g transform={`translate(${baseX - 22}, ${valveY - 25})`}>
                      <rect x="8" y="0" width="28" height="32" rx="4" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
                      <circle cx="22" cy="16" r="10" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                      <circle cx="22" cy="16" r="6" fill="#475569" />
                      <rect x="18" y="-6" width="8" height="10" rx="2" fill="#475569" />
                      <circle cx="22" cy="34" r="3" fill="#94A3B8" />
                    </g>

                    <circle
                      cx={baseX + 28}
                      cy={valveY - 15}
                      r="7"
                      className={indicator.dot}
                      style={{ animation: `${indicator.animation} 1.5s ease-in-out infinite` }}
                    />
                    <circle cx={baseX + 28} cy={valveY - 15} r="7" className={indicator.dot} opacity="0.35" style={{ animation: `${indicator.animation} 1.5s ease-in-out infinite`, animationDelay: '0.3s' }} />

                    <text x={baseX} y={valveY + 35} textAnchor="middle" fontSize="13" fill="#1E293B" fontWeight="600">{valve.name}</text>

                    <g transform={`translate(${baseX - 60}, ${valveY + 48})`}>
                      <rect x="0" y="0" width="120" height="22" rx="11" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
                      <Calendar className="w-3.5 h-3.5" style={{ transform: 'translate(10px, 4px)', color: '#64748B' }} />
                      <text x="30" y="15" fontSize="11" fill="#64748B">{formatDate(valve.lastInspection)}</text>
                    </g>

                    <line x1={baseX} y1={valveY + 80} x2={baseX} y2={valveY + 120} stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />

                    {idx === 0 && (
                      <g transform={`translate(${baseX - 28}, ${valveY + 120})`}>
                        <rect x="0" y="0" width="56" height="44" rx="8" fill="#FEF3C7" stroke="#FCD34D" strokeWidth="1.5" />
                        <circle cx="16" cy="32" r="6" fill="#F97316" opacity="0.7" />
                        <circle cx="40" cy="32" r="6" fill="#F97316" opacity="0.7" />
                        <rect x="10" y="10" width="36" height="4" rx="2" fill="#D97706" />
                        <text x="28" y="-5" textAnchor="middle" fontSize="10" fill="#92400E" fontWeight="500">燃气灶</text>
                      </g>
                    )}

                    {idx === 1 && (
                      <g transform={`translate(${baseX - 24}, ${valveY + 120})`}>
                        <rect x="0" y="0" width="48" height="44" rx="8" fill="#DBEAFE" stroke="#93C5FD" strokeWidth="1.5" />
                        <Droplets className="w-5 h-5" style={{ transform: 'translate(12px, 8px)', color: '#3B82F6' }} />
                        <line x1="8" y1="28" x2="40" y2="28" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
                        <line x1="8" y1="34" x2="30" y2="34" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
                        <text x="24" y="-5" textAnchor="middle" fontSize="10" fill="#1E40AF" fontWeight="500">热水器</text>
                      </g>
                    )}

                    {idx === 2 && (
                      <g transform={`translate(${baseX - 22}, ${valveY + 120})`}>
                        <rect x="0" y="0" width="44" height="44" rx="8" fill="#FCE7F3" stroke="#F9A8D4" strokeWidth="1.5" />
                        <Home className="w-5 h-5" style={{ transform: 'translate(10px, 8px)', color: '#DB2777' }} />
                        <rect x="8" y="28" width="28" height="8" rx="2" fill="#FBCFE8" />
                        <text x="22" y="-5" textAnchor="middle" fontSize="10" fill="#9D174D" fontWeight="500">备用接口</text>
                      </g>
                    )}
                  </g>
                );
              })}

              <g transform="translate(720, 285)">
                <rect x="0" y="0" width="155" height="45" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
                <g transform="translate(10, 10)">
                  <circle cx="6" cy="6" r="5" className="bg-green-500" fill="#10B981" style={{ animation: 'blink-green 1.5s ease-in-out infinite' }} />
                  <text x="18" y="10" fontSize="11" fill="#475569">正常</text>
                </g>
                <g transform="translate(70, 10)">
                  <circle cx="6" cy="6" r="5" fill="#EAB308" style={{ animation: 'blink-yellow 1.5s ease-in-out infinite' }} />
                  <text x="18" y="10" fontSize="11" fill="#475569">待检测</text>
                </g>
                <g transform="translate(10, 28)">
                  <circle cx="6" cy="6" r="5" fill="#EF4444" style={{ animation: 'pulse-danger 1.5s ease-in-out infinite' }} />
                  <text x="18" y="10" fontSize="11" fill="#475569">需维修</text>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </section>

      <section style={{ animation: 'fadeInUp 0.5s ease-out 0.05s both' }}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {gasValves.map((valve, idx) => {
            const indicator = statusIndicatorMap[valve.status];
            return (
              <div
                key={valve.id}
                className="card-base p-5"
                style={{ animation: `fadeInUp 0.4s ease-out ${idx * 0.06}s both` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="relative w-11 h-11 rounded-xl bg-fire-50 flex items-center justify-center">
                      <Flame className="w-5 h-5 text-fire-600" />
                      <span
                        className={cn(
                          'absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white',
                          indicator.dot
                        )}
                        style={{ animation: `${indicator.animation} 1.5s ease-in-out infinite` }}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{valve.name}</h3>
                      <StatusBadge status={valve.status} type="gas" size="sm" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 mb-4">
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <span className="text-slate-600 line-clamp-1">{valve.location}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm pl-0.5">
                    <ChevronRight className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <span className="text-slate-500 text-xs leading-relaxed line-clamp-2">{valve.pipeRoute || '暂无管道走向说明'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 mb-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(valve.lastInspection)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>每{valve.cycleDays}天</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenInspectionModal(valve)}
                    className="btn-safety !py-1.5 !px-3 text-xs flex-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    记录检测
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenValveModal(valve)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteValve(valve.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-fire-50 hover:text-fire-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ animation: 'fadeInUp 0.5s ease-out 0.1s both' }}>
        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">检测历史记录</h2>
                <p className="text-sm text-slate-500">共 {gasInspections.length} 条记录</p>
              </div>
            </div>
          </div>

          {sortedInspections.length === 0 ? (
            <div className="py-12">
              <Empty text="暂无检测记录，点击「记录检测」添加第一条记录" />
            </div>
          ) : (
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-3 font-medium text-slate-600 whitespace-nowrap">检测日期</th>
                    <th className="text-left py-3 px-3 font-medium text-slate-600 whitespace-nowrap">阀门名称</th>
                    <th className="text-left py-3 px-3 font-medium text-slate-600 whitespace-nowrap">检测结果</th>
                    <th className="text-left py-3 px-3 font-medium text-slate-600 whitespace-nowrap">检测人员</th>
                    <th className="text-left py-3 px-3 font-medium text-slate-600">备注</th>
                    <th className="text-right py-3 px-3 font-medium text-slate-600 whitespace-nowrap">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedInspections.map((record) => (
                    <tr key={record.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">{formatDate(record.inspectDate)}</td>
                      <td className="py-3.5 px-3 text-slate-800 font-medium whitespace-nowrap">{getValveName(record.valveId)}</td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={cn(
                          'badge-base',
                          resultColorMap[record.result] || 'bg-slate-100 text-slate-700'
                        )}>
                          {record.result}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{record.inspector || '-'}</td>
                      <td className="py-3.5 px-3 text-slate-500 max-w-xs truncate">{record.notes || '-'}</td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDeleteInspection(record.id)}
                          className="inline-flex items-center gap-1 text-xs text-fire-600 hover:text-fire-700 hover:bg-fire-50 px-2 py-1 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <Modal
        open={valveModalOpen}
        onClose={() => setValveModalOpen(false)}
        title={editingValve ? '编辑阀门' : '新增阀门'}
        onConfirm={handleSubmitValve}
        confirmText={editingValve ? '保存修改' : '新增阀门'}
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">
              阀门名称 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              value={valveForm.name}
              onChange={(e) => setValveForm({ ...valveForm, name: e.target.value })}
              placeholder="例如：厨房主阀"
              className="input-base"
            />
          </div>

          <div>
            <label className="label-base">
              位置描述 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              value={valveForm.location}
              onChange={(e) => setValveForm({ ...valveForm, location: e.target.value })}
              placeholder="例如：厨房橱柜下方左侧"
              className="input-base"
            />
          </div>

          <div>
            <label className="label-base">管道走向说明</label>
            <textarea
              value={valveForm.pipeRoute}
              onChange={(e) => setValveForm({ ...valveForm, pipeRoute: e.target.value })}
              placeholder="例如：外墙 → 主阀 → 灶台分支 → 热水器分支"
              rows={2}
              className="input-base resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">上次检测日期</label>
              <input
                type="date"
                value={valveForm.lastInspection}
                onChange={(e) => setValveForm({ ...valveForm, lastInspection: e.target.value })}
                className="input-base"
              />
            </div>

            <div>
              <label className="label-base">检测周期（天）</label>
              <input
                type="number"
                min="1"
                value={valveForm.cycleDays}
                onChange={(e) => setValveForm({ ...valveForm, cycleDays: parseInt(e.target.value) || 90 })}
                className="input-base"
              />
            </div>
          </div>

          <div>
            <label className="label-base">状态</label>
            <select
              value={valveForm.status}
              onChange={(e) => setValveForm({ ...valveForm, status: e.target.value as GasValve['status'] })}
              className="input-base"
            >
              <option value="normal">正常</option>
              <option value="pending">待检测</option>
              <option value="repair">需维修</option>
            </select>
          </div>

          <div>
            <label className="label-base">备注</label>
            <textarea
              value={valveForm.notes}
              onChange={(e) => setValveForm({ ...valveForm, notes: e.target.value })}
              placeholder="补充说明信息..."
              rows={2}
              className="input-base resize-none"
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={inspectionModalOpen}
        onClose={() => setInspectionModalOpen(false)}
        title={inspectingValve ? `记录检测 - ${inspectingValve.name}` : '记录检测'}
        onConfirm={handleSubmitInspection}
        confirmText="提交检测"
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">检测日期</label>
            <input
              type="date"
              value={inspectionForm.inspectDate}
              onChange={(e) => setInspectionForm({ ...inspectionForm, inspectDate: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="label-base">检测结果</label>
            <select
              value={inspectionForm.result}
              onChange={(e) => setInspectionForm({ ...inspectionForm, result: e.target.value })}
              className="input-base"
            >
              <option value="合格">合格</option>
              <option value="需关注">需关注</option>
              <option value="不合格">不合格</option>
            </select>
          </div>

          <div>
            <label className="label-base">检测人员</label>
            <input
              type="text"
              value={inspectionForm.inspector}
              onChange={(e) => setInspectionForm({ ...inspectionForm, inspector: e.target.value })}
              placeholder="例如：用户自检 或 王师傅（燃气公司）"
              className="input-base"
            />
          </div>

          <div>
            <label className="label-base">备注</label>
            <textarea
              value={inspectionForm.notes}
              onChange={(e) => setInspectionForm({ ...inspectionForm, notes: e.target.value })}
              placeholder="记录检测过程中发现的问题或说明..."
              rows={3}
              className="input-base resize-none"
            />
          </div>

          <div className="rounded-xl bg-safety-50 border border-safety-100 p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-safety-600 mt-0.5 shrink-0" />
              <p className="text-xs text-safety-700 leading-relaxed">
                提交后将自动更新该阀门的「上次检测日期」和「状态」。检测结果为「不合格」时状态变为需维修，「需关注」时变为待检测。
              </p>
            </div>
          </div>
        </div>
      </Modal>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes blink-green {
          0%, 100% {
            opacity: 1;
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5);
          }
          50% {
            opacity: 0.6;
            box-shadow: 0 0 0 6px rgba(16, 185, 129, 0);
          }
        }

        @keyframes blink-yellow {
          0%, 100% {
            opacity: 1;
            box-shadow: 0 0 0 0 rgba(234, 179, 8, 0.5);
          }
          50% {
            opacity: 0.6;
            box-shadow: 0 0 0 6px rgba(234, 179, 8, 0);
          }
        }

        @keyframes pulse-danger {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6);
          }
          25% {
            transform: scale(1.05);
          }
          50% {
            opacity: 0.85;
            box-shadow: 0 0 0 8px rgba(239, 68, 68, 0);
          }
          75% {
            transform: scale(1.02);
          }
        }
      `}</style>
    </div>
  );
}
