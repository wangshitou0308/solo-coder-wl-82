import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EscapeRoom, EscapePoint, DrillRecord, DrillReview } from '../types';
import { mockEscapeRooms, mockEscapePoints, mockDrillRecords } from '../data/mockData';

interface EscapeState {
  escapeRooms: EscapeRoom[];
  escapePoints: EscapePoint[];
  drillRecords: DrillRecord[];
  addRoom: (room: Omit<EscapeRoom, 'id'>) => void;
  updateRoom: (id: string, updates: Partial<EscapeRoom>) => void;
  deleteRoom: (id: string) => void;
  updateRoomPosition: (id: string, posX: number, posY: number) => void;
  addPoint: (point: Omit<EscapePoint, 'id'>) => void;
  updatePoint: (id: string, updates: Partial<EscapePoint>) => void;
  deletePoint: (id: string) => void;
  updatePointPosition: (id: string, posX: number, posY: number) => void;
  addDrillRecord: (record: Omit<DrillRecord, 'id'>) => void;
  updateDrillRecord: (id: string, updates: Partial<DrillRecord>) => void;
  deleteDrillRecord: (id: string) => void;
}

const generateRoomId = () => `room-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const generatePointId = () => `point-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const generateDrillId = () => `drill-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useEscapeStore = create<EscapeState>()(
  persist(
    (set) => ({
      escapeRooms: mockEscapeRooms,
      escapePoints: mockEscapePoints,
      drillRecords: mockDrillRecords,
      addRoom: (room) =>
        set((state) => ({
          escapeRooms: [...state.escapeRooms, { ...room, id: generateRoomId() }]
        })),
      updateRoom: (id, updates) =>
        set((state) => ({
          escapeRooms: state.escapeRooms.map((room) =>
            room.id === id ? { ...room, ...updates } : room
          )
        })),
      deleteRoom: (id) =>
        set((state) => ({
          escapeRooms: state.escapeRooms.filter((room) => room.id !== id)
        })),
      updateRoomPosition: (id, posX, posY) =>
        set((state) => ({
          escapeRooms: state.escapeRooms.map((room) =>
            room.id === id ? { ...room, posX, posY } : room
          )
        })),
      addPoint: (point) =>
        set((state) => ({
          escapePoints: [...state.escapePoints, { ...point, id: generatePointId() }]
        })),
      updatePoint: (id, updates) =>
        set((state) => ({
          escapePoints: state.escapePoints.map((point) =>
            point.id === id ? { ...point, ...updates } : point
          )
        })),
      deletePoint: (id) =>
        set((state) => ({
          escapePoints: state.escapePoints.filter((point) => point.id !== id)
        })),
      updatePointPosition: (id, posX, posY) =>
        set((state) => ({
          escapePoints: state.escapePoints.map((point) =>
            point.id === id ? { ...point, posX, posY } : point
          )
        })),
      addDrillRecord: (record) =>
        set((state) => ({
          drillRecords: [
            { ...record, id: generateDrillId() },
            ...state.drillRecords
          ]
        })),
      updateDrillRecord: (id, updates) =>
        set((state) => ({
          drillRecords: state.drillRecords.map((record) =>
            record.id === id ? { ...record, ...updates } : record
          )
        })),
      deleteDrillRecord: (id) =>
        set((state) => ({
          drillRecords: state.drillRecords.filter((record) => record.id !== id)
        }))
    }),
    {
      name: 'fire-safety-escape'
    }
  )
);
