import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Equipment, EquipmentStatus } from '../types';
import { mockEquipments } from '../data/mockData';

interface EquipmentState {
  equipments: Equipment[];
  addEquipment: (equipment: Omit<Equipment, 'id' | 'createdAt'>) => void;
  updateEquipment: (id: string, updates: Partial<Equipment>) => void;
  deleteEquipment: (id: string) => void;
  updateStatus: (id: string, status: EquipmentStatus) => void;
}

const generateId = () => `eq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useEquipmentStore = create<EquipmentState>()(
  persist(
    (set) => ({
      equipments: mockEquipments,
      addEquipment: (equipment) =>
        set((state) => ({
          equipments: [
            ...state.equipments,
            {
              ...equipment,
              id: generateId(),
              createdAt: new Date().toISOString()
            }
          ]
        })),
      updateEquipment: (id, updates) =>
        set((state) => ({
          equipments: state.equipments.map((eq) =>
            eq.id === id ? { ...eq, ...updates } : eq
          )
        })),
      deleteEquipment: (id) =>
        set((state) => ({
          equipments: state.equipments.filter((eq) => eq.id !== id)
        })),
      updateStatus: (id, status) =>
        set((state) => ({
          equipments: state.equipments.map((eq) =>
            eq.id === id ? { ...eq, status } : eq
          )
        }))
    }),
    {
      name: 'fire-safety-equipment'
    }
  )
);
