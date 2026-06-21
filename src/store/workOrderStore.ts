import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WorkOrder } from '../types';

interface WorkOrderState {
  workOrders: WorkOrder[];
  addWorkOrder: (order: Omit<WorkOrder, 'id' | 'createdAt'>) => void;
  updateWorkOrder: (id: string, updates: Partial<WorkOrder>) => void;
  deleteWorkOrder: (id: string) => void;
  resolveWorkOrder: (id: string, resolution: string) => void;
}

const generateId = () => `wo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo-001',
    source: 'gas',
    relatedId: 'valve-004',
    title: '阀门手柄松动需维修',
    description: '备用接口阀手柄松动，需要联系维修人员紧固',
    status: 'pending',
    assigneeId: '',
    assigneeName: '',
    resolvedAt: '',
    resolution: '',
    createdAt: new Date().toISOString()
  },
  {
    id: 'wo-002',
    source: 'inspection',
    relatedId: 'ir-005',
    title: '燃气报警器过期需更换',
    description: '设备已过期，已申请采购新设备',
    status: 'processing',
    assigneeId: 'fm-001',
    assigneeName: '张伟',
    resolvedAt: '',
    resolution: '',
    createdAt: new Date().toISOString()
  }
];

export const useWorkOrderStore = create<WorkOrderState>()(
  persist(
    (set) => ({
      workOrders: mockWorkOrders,
      addWorkOrder: (order) =>
        set((state) => ({
          workOrders: [
            ...state.workOrders,
            {
              ...order,
              id: generateId(),
              createdAt: new Date().toISOString()
            }
          ]
        })),
      updateWorkOrder: (id, updates) =>
        set((state) => ({
          workOrders: state.workOrders.map((wo) =>
            wo.id === id ? { ...wo, ...updates } : wo
          )
        })),
      deleteWorkOrder: (id) =>
        set((state) => ({
          workOrders: state.workOrders.filter((wo) => wo.id !== id)
        })),
      resolveWorkOrder: (id, resolution) =>
        set((state) => ({
          workOrders: state.workOrders.map((wo) =>
            wo.id === id
              ? { ...wo, status: 'resolved' as const, resolution, resolvedAt: new Date().toISOString() }
              : wo
          )
        }))
    }),
    {
      name: 'fire-safety-workorder'
    }
  )
);
