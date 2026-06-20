export type EquipmentType =
  | 'fire_extinguisher'
  | 'smoke_alarm'
  | 'gas_alarm'
  | 'escape_rope'
  | 'fire_blanket'
  | 'other';

export type EquipmentStatus = 'normal' | 'warning' | 'expired';

export type CheckResult = 'pass' | 'maintenance' | 'replaced';

export interface Equipment {
  id: string;
  name: string;
  type: EquipmentType;
  model: string;
  location: string;
  purchaseDate: string;
  expireDate: string;
  checkCycleDays: number;
  lastCheckDate: string;
  status: EquipmentStatus;
  notes: string;
  createdAt: string;
}

export interface InspectionRecord {
  id: string;
  equipmentId: string;
  checkDate: string;
  result: CheckResult;
  notes: string;
  createdAt: string;
}

export interface EscapeRoom {
  id: string;
  name: string;
  floor: number;
  description: string;
  posX: number;
  posY: number;
  width: number;
  height: number;
}

export interface EscapePoint {
  id: string;
  type: 'exit' | 'assembly' | 'hazard';
  label: string;
  posX: number;
  posY: number;
}

export interface DrillRecord {
  id: string;
  drillDate: string;
  participants: string;
  durationMin: number;
  evaluation: 'excellent' | 'good' | 'fair' | 'poor';
  notes: string;
}

export interface GasValve {
  id: string;
  name: string;
  location: string;
  pipeRoute: string;
  lastInspection: string;
  cycleDays: number;
  status: 'normal' | 'pending' | 'repair';
  notes: string;
}

export interface GasInspection {
  id: string;
  valveId: string;
  inspectDate: string;
  result: string;
  inspector: string;
  notes: string;
}
