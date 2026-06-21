import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SafetyArchive, ProcurementSuggestion } from '../types';

interface SafetyArchiveState {
  archives: SafetyArchive[];
  procurements: ProcurementSuggestion[];
  addArchive: (archive: Omit<SafetyArchive, 'id' | 'createdAt'>) => void;
  updateArchive: (id: string, updates: Partial<SafetyArchive>) => void;
  deleteArchive: (id: string) => void;
  addProcurement: (suggestion: Omit<ProcurementSuggestion, 'id' | 'createdAt'>) => void;
  updateProcurement: (id: string, updates: Partial<ProcurementSuggestion>) => void;
  deleteProcurement: (id: string) => void;
}

const generateArchiveId = () => `arc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const generateProcurementId = () => `proc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const mockArchives: SafetyArchive[] = [
  {
    id: 'arc-001',
    equipmentId: 'eq-003',
    type: 'inspection_photo',
    name: '燃气报警器过期检测照片',
    description: '燃气报警器 QT-100 过期检测现场照片',
    fileName: 'gas-alarm-inspection.jpg',
    fileUrl: '/uploads/arc-001/gas-alarm-inspection.jpg',
    uploadDate: '2025-05-10',
    createdAt: '2025-05-10T08:00:00.000Z'
  },
  {
    id: 'arc-002',
    equipmentId: 'eq-001',
    type: 'purchase_receipt',
    name: '干粉灭火器购买凭证',
    description: '干粉灭火器 MFZ/ABC4 购买发票扫描件',
    fileName: 'extinguisher-receipt.pdf',
    fileUrl: '/uploads/arc-002/extinguisher-receipt.pdf',
    uploadDate: '2024-11-20',
    createdAt: '2024-11-20T10:30:00.000Z'
  }
];

const mockProcurements: ProcurementSuggestion[] = [
  {
    id: 'proc-001',
    equipmentId: 'eq-003',
    equipmentName: '燃气报警器 QT-100',
    reason: '设备已过期，需更换',
    budget: 150,
    status: 'suggested',
    oldEquipmentDisposal: '',
    purchaseDate: '',
    createdAt: '2025-06-01T09:00:00.000Z'
  },
  {
    id: 'proc-002',
    equipmentId: 'eq-006',
    equipmentName: '二氧化碳灭火器 MT/3',
    reason: '压力表异常且已过期',
    budget: 280,
    status: 'budgeted',
    oldEquipmentDisposal: '送至消防器材回收点',
    purchaseDate: '',
    createdAt: '2025-06-05T14:00:00.000Z'
  }
];

export const useSafetyArchiveStore = create<SafetyArchiveState>()(
  persist(
    (set) => ({
      archives: mockArchives,
      procurements: mockProcurements,
      addArchive: (archive) =>
        set((state) => ({
          archives: [
            ...state.archives,
            {
              ...archive,
              id: generateArchiveId(),
              createdAt: new Date().toISOString()
            }
          ]
        })),
      updateArchive: (id, updates) =>
        set((state) => ({
          archives: state.archives.map((arc) =>
            arc.id === id ? { ...arc, ...updates } : arc
          )
        })),
      deleteArchive: (id) =>
        set((state) => ({
          archives: state.archives.filter((arc) => arc.id !== id)
        })),
      addProcurement: (suggestion) =>
        set((state) => ({
          procurements: [
            ...state.procurements,
            {
              ...suggestion,
              id: generateProcurementId(),
              createdAt: new Date().toISOString()
            }
          ]
        })),
      updateProcurement: (id, updates) =>
        set((state) => ({
          procurements: state.procurements.map((proc) =>
            proc.id === id ? { ...proc, ...updates } : proc
          )
        })),
      deleteProcurement: (id) =>
        set((state) => ({
          procurements: state.procurements.filter((proc) => proc.id !== id)
        }))
    }),
    {
      name: 'fire-safety-archive'
    }
  )
);
