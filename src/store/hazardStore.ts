import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { HazardSource } from '../types';

interface HazardState {
  hazards: HazardSource[];
  addHazard: (hazard: Omit<HazardSource, 'id' | 'createdAt'>) => void;
  updateHazard: (id: string, updates: Partial<HazardSource>) => void;
  deleteHazard: (id: string) => void;
}

const generateId = () => `hz-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const mockHazards: HazardSource[] = [
  {
    id: 'hz-001',
    name: '厨房燃气管道',
    type: 'kitchen_gas',
    location: '厨房',
    floor: 1,
    posX: 140,
    posY: 290,
    riskLevel: 'high',
    description: '厨房燃气主管道及分支',
    escapePointId: 'point-004',
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: 'hz-002',
    name: '客厅插座老化',
    type: 'outlet',
    location: '客厅东墙',
    floor: 1,
    posX: 350,
    posY: 120,
    riskLevel: 'medium',
    description: '客厅东墙插座使用年限较长',
    escapePointId: '',
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: 'hz-003',
    name: '走廊杂物堆放',
    type: 'clutter',
    location: '客厅至卧室走廊',
    floor: 1,
    posX: 220,
    posY: 130,
    riskLevel: 'medium',
    description: '走廊堆放纸箱影响通行',
    escapePointId: '',
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: 'hz-004',
    name: '阳台通道阻塞',
    type: 'balcony_blockage',
    location: '客厅阳台',
    floor: 1,
    posX: 400,
    posY: 60,
    riskLevel: 'high',
    description: '阳台存放大量物品阻塞逃生通道',
    escapePointId: 'point-002',
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z'
  }
];

export const useHazardStore = create<HazardState>()(
  persist(
    (set) => ({
      hazards: mockHazards,
      addHazard: (hazard) =>
        set((state) => ({
          hazards: [
            ...state.hazards,
            { ...hazard, id: generateId(), createdAt: new Date().toISOString() }
          ]
        })),
      updateHazard: (id, updates) =>
        set((state) => ({
          hazards: state.hazards.map((h) =>
            h.id === id ? { ...h, ...updates } : h
          )
        })),
      deleteHazard: (id) =>
        set((state) => ({
          hazards: state.hazards.filter((h) => h.id !== id)
        }))
    }),
    {
      name: 'fire-safety-hazard'
    }
  )
);
