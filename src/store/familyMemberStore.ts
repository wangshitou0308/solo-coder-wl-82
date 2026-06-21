import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FamilyMember } from '../types';

interface FamilyMemberState {
  members: FamilyMember[];
  addMember: (member: Omit<FamilyMember, 'id' | 'createdAt'>) => void;
  updateMember: (id: string, updates: Partial<FamilyMember>) => void;
  deleteMember: (id: string) => void;
}

const generateId = () => `fm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const mockMembers: FamilyMember[] = [
  {
    id: 'fm-001',
    name: '张伟',
    ageGroup: 'adult',
    age: 38,
    isMobilityLimited: false,
    phone: '13800138001',
    relation: '父亲',
    notes: '',
    createdAt: new Date().toISOString()
  },
  {
    id: 'fm-002',
    name: '李娜',
    ageGroup: 'adult',
    age: 36,
    isMobilityLimited: false,
    phone: '13800138002',
    relation: '母亲',
    notes: '',
    createdAt: new Date().toISOString()
  },
  {
    id: 'fm-003',
    name: '张小明',
    ageGroup: 'child',
    age: 8,
    isMobilityLimited: false,
    phone: '',
    relation: '儿子',
    notes: '',
    createdAt: new Date().toISOString()
  },
  {
    id: 'fm-004',
    name: '张奶奶',
    ageGroup: 'elderly',
    age: 72,
    isMobilityLimited: true,
    phone: '13800138004',
    relation: '奶奶',
    notes: '',
    createdAt: new Date().toISOString()
  }
];

export const useFamilyMemberStore = create<FamilyMemberState>()(
  persist(
    (set) => ({
      members: mockMembers,
      addMember: (member) =>
        set((state) => ({
          members: [
            ...state.members,
            {
              ...member,
              id: generateId(),
              createdAt: new Date().toISOString()
            }
          ]
        })),
      updateMember: (id, updates) =>
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          )
        })),
      deleteMember: (id) =>
        set((state) => ({
          members: state.members.filter((m) => m.id !== id)
        }))
    }),
    {
      name: 'fire-safety-family'
    }
  )
);
