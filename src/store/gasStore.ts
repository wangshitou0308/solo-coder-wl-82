import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GasValve, GasInspection } from '../types';
import { mockGasValves, mockGasInspections } from '../data/mockData';

interface GasState {
  gasValves: GasValve[];
  gasInspections: GasInspection[];
  addValve: (valve: Omit<GasValve, 'id'>) => void;
  updateValve: (id: string, updates: Partial<GasValve>) => void;
  deleteValve: (id: string) => void;
  updateValveStatus: (id: string, status: GasValve['status']) => void;
  addInspection: (inspection: Omit<GasInspection, 'id'>) => void;
  updateInspection: (id: string, updates: Partial<GasInspection>) => void;
  deleteInspection: (id: string) => void;
}

const generateValveId = () => `valve-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const generateInspectionId = () => `gi-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useGasStore = create<GasState>()(
  persist(
    (set) => ({
      gasValves: mockGasValves,
      gasInspections: mockGasInspections,
      addValve: (valve) =>
        set((state) => ({
          gasValves: [...state.gasValves, { ...valve, id: generateValveId() }]
        })),
      updateValve: (id, updates) =>
        set((state) => ({
          gasValves: state.gasValves.map((valve) =>
            valve.id === id ? { ...valve, ...updates } : valve
          )
        })),
      deleteValve: (id) =>
        set((state) => ({
          gasValves: state.gasValves.filter((valve) => valve.id !== id)
        })),
      updateValveStatus: (id, status) =>
        set((state) => ({
          gasValves: state.gasValves.map((valve) =>
            valve.id === id ? { ...valve, status } : valve
          )
        })),
      addInspection: (inspection) =>
        set((state) => ({
          gasInspections: [
            { ...inspection, id: generateInspectionId() },
            ...state.gasInspections
          ]
        })),
      updateInspection: (id, updates) =>
        set((state) => ({
          gasInspections: state.gasInspections.map((inspection) =>
            inspection.id === id ? { ...inspection, ...updates } : inspection
          )
        })),
      deleteInspection: (id) =>
        set((state) => ({
          gasInspections: state.gasInspections.filter((inspection) => inspection.id !== id)
        }))
    }),
    {
      name: 'fire-safety-gas'
    }
  )
);
