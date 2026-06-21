import { useState, useMemo } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Baby,
  Heart,
  AlertTriangle,
  Phone,
  UserCircle,
  StickyNote
} from 'lucide-react';
import type { FamilyMember, AgeGroup } from '@/types';
import { useFamilyMemberStore } from '@/store/familyMemberStore';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import Drawer from '@/components/Drawer';
import Modal from '@/components/Modal';
import { cn } from '@/lib/utils';

const ageGroupLabels: Record<AgeGroup, string> = {
  child: '儿童',
  adult: '成人',
  elderly: '老人'
};

const ageGroupColors: Record<AgeGroup, string> = {
  child: 'bg-amber-50 text-amber-700',
  adult: 'bg-safety-50 text-safety-700',
  elderly: 'bg-purple-50 text-purple-700'
};

const avatarColors: Record<AgeGroup, string> = {
  child: 'bg-amber-500',
  adult: 'bg-safety-500',
  elderly: 'bg-purple-500'
};

interface FormData {
  name: string;
  ageGroup: AgeGroup;
  age: number;
  isMobilityLimited: boolean;
  phone: string;
  relation: string;
  notes: string;
}

const defaultFormData: FormData = {
  name: '',
  ageGroup: 'adult',
  age: 30,
  isMobilityLimited: false,
  phone: '',
  relation: '',
  notes: ''
};

export default function FamilyPage() {
  const { members, addMember, updateMember, deleteMember } = useFamilyMemberStore();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const stats = useMemo(() => ({
    total: members.length,
    children: members.filter((m) => m.ageGroup === 'child').length,
    elderly: members.filter((m) => m.ageGroup === 'elderly').length,
    mobilityLimited: members.filter((m) => m.isMobilityLimited).length
  }), [members]);

  const handleOpenAddDrawer = () => {
    setEditingId(null);
    setFormData({ ...defaultFormData });
    setFormErrors({});
    setDrawerOpen(true);
  };

  const handleOpenEditDrawer = (member: FamilyMember) => {
    setEditingId(member.id);
    setFormData({
      name: member.name,
      ageGroup: member.ageGroup,
      age: member.age,
      isMobilityLimited: member.isMobilityLimited,
      phone: member.phone,
      relation: member.relation,
      notes: member.notes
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
    if (!formData.name.trim()) errors.name = '请输入姓名';
    if (formData.age <= 0) errors.age = '年龄必须大于0';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const memberData = {
      name: formData.name.trim(),
      ageGroup: formData.ageGroup,
      age: Number(formData.age),
      isMobilityLimited: formData.isMobilityLimited,
      phone: formData.phone.trim(),
      relation: formData.relation.trim(),
      notes: formData.notes.trim()
    };

    if (editingId) {
      updateMember(editingId, memberData);
    } else {
      addMember(memberData);
    }

    handleCloseDrawer();
  };

  const handleOpenDeleteModal = (id: string) => {
    setDeletingId(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;
    deleteMember(deletingId);
    setDeletingId(null);
  };

  return (
    <div className="min-h-full">
      <PageHeader
        title="家庭成员管理"
        description="管理家庭成员基本信息、年龄分组与特殊需求"
        actions={
          <button type="button" className="btn-fire" onClick={handleOpenAddDrawer}>
            <Plus className="w-4 h-4" />
            新增成员
          </button>
        }
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="总人数"
            value={stats.total}
            icon={<Users className="w-6 h-6" />}
            color="blue"
            suffix="人"
          />
          <StatCard
            title="儿童"
            value={stats.children}
            icon={<Baby className="w-6 h-6" />}
            color="orange"
            suffix="人"
          />
          <StatCard
            title="老人"
            value={stats.elderly}
            icon={<Heart className="w-6 h-6" />}
            color="default"
            suffix="人"
          />
          <StatCard
            title="行动不便"
            value={stats.mobilityLimited}
            icon={<AlertTriangle className="w-6 h-6" />}
            color="red"
            suffix="人"
          />
        </div>

        {members.length === 0 ? (
          <div className="card-base py-20 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm">暂无数据</p>
            <button type="button" className="btn-fire mt-4" onClick={handleOpenAddDrawer}>
              <Plus className="w-4 h-4" />
              添加第一个成员
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {members.map((member, index) => (
              <div
                key={member.id}
                className="card-base relative overflow-hidden animate-fade-in-up transition-all"
                style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
              >
                <div className={cn('absolute left-0 top-0 bottom-0 w-1', avatarColors[member.ageGroup])} />

                <div className="p-5 pl-6">
                  <div className="flex items-start gap-3 mb-3">
                    <div className={cn(
                      'w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0',
                      avatarColors[member.ageGroup]
                    )}>
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-slate-800 truncate">{member.name}</h3>
                        {member.relation && (
                          <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
                            {member.relation}
                          </span>
                        )}
                      </div>
                      <span className={cn('inline-block px-2 py-0.5 rounded-md text-xs font-medium', ageGroupColors[member.ageGroup])}>
                        {ageGroupLabels[member.ageGroup]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 py-3 border-y border-slate-100">
                    <div className="flex items-center gap-2 text-sm">
                      <UserCircle className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500 shrink-0">年龄</span>
                      <span className="text-slate-700 ml-auto">{member.age}岁</span>
                    </div>
                    {member.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-500 shrink-0">电话</span>
                        <span className="text-slate-700 ml-auto">{member.phone}</span>
                      </div>
                    )}
                    {member.isMobilityLimited && (
                      <div className="flex items-center gap-2 text-sm">
                        <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0" />
                        <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-orange-50 text-orange-700">
                          行动不便
                        </span>
                      </div>
                    )}
                  </div>

                  {member.notes && (
                    <div className="mt-3 flex items-start gap-2 text-sm text-slate-500">
                      <StickyNote className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{member.notes}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-1.5 mt-4">
                    <button
                      type="button"
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      title="编辑"
                      onClick={() => handleOpenEditDrawer(member)}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className="p-2 rounded-lg text-fire-500 hover:bg-fire-50 hover:text-fire-700 transition-colors"
                      title="删除"
                      onClick={() => handleOpenDeleteModal(member.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        title={editingId ? '编辑成员' : '新增成员'}
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">
              姓名 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              className={cn('input-base', formErrors.name && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              placeholder="请输入姓名"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {formErrors.name && <p className="mt-1 text-xs text-fire-500">{formErrors.name}</p>}
          </div>

          <div>
            <label className="label-base">年龄分组</label>
            <select
              className="input-base"
              value={formData.ageGroup}
              onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value as AgeGroup })}
            >
              {Object.entries(ageGroupLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-base">年龄</label>
            <input
              type="number"
              min={1}
              className={cn('input-base', formErrors.age && 'border-fire-300 focus:ring-fire-500 focus:border-fire-500')}
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
            />
            {formErrors.age && <p className="mt-1 text-xs text-fire-500">{formErrors.age}</p>}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isMobilityLimited"
              className="w-4 h-4 rounded border-slate-300 text-safety-600 focus:ring-safety-500"
              checked={formData.isMobilityLimited}
              onChange={(e) => setFormData({ ...formData, isMobilityLimited: e.target.checked })}
            />
            <label htmlFor="isMobilityLimited" className="label-base">行动不便</label>
          </div>

          <div>
            <label className="label-base">联系电话</label>
            <input
              type="text"
              className="input-base"
              placeholder="请输入联系电话（选填）"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">关系</label>
            <input
              type="text"
              className="input-base"
              placeholder="如：父亲、母亲、儿子、奶奶等"
              value={formData.relation}
              onChange={(e) => setFormData({ ...formData, relation: e.target.value })}
            />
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
            <p>确定要删除这个家庭成员吗？</p>
            <p className="mt-1">删除后无法恢复。</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
