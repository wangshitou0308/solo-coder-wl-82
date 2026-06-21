import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InspectionRecord, InspectionCheckItem } from '../types';
import { mockInspectionRecords } from '../data/mockData';

interface InspectionState {
  inspectionRecords: InspectionRecord[];
  addRecord: (record: Omit<InspectionRecord, 'id' | 'createdAt'>) => void;
  getRecordsByEquipment: (equipmentId: string) => InspectionRecord[];
  deleteRecord: (id: string) => void;
}

const generateId = () => `ir-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useInspectionStore = create<InspectionState>()(
  persist(
    (set, get) => ({
      inspectionRecords: mockInspectionRecords,
      addRecord: (record) =>
        set((state) => ({
          inspectionRecords: [
            {
              ...record,
              id: generateId(),
              createdAt: new Date().toISOString()
            },
            ...state.inspectionRecords
          ]
        })),
      getRecordsByEquipment: (equipmentId) =>
        get().inspectionRecords.filter((r) => r.equipmentId === equipmentId),
      deleteRecord: (id) =>
        set((state) => ({
          inspectionRecords: state.inspectionRecords.filter((r) => r.id !== id)
        }))
    }),
    {
      name: 'fire-safety-inspection'
    }
  )
);
