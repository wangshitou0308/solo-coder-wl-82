export type EquipmentType =
  | 'fire_extinguisher'
  | 'smoke_alarm'
  | 'gas_alarm'
  | 'escape_rope'
  | 'fire_blanket'
  | 'other';

export type EquipmentStatus = 'normal' | 'warning' | 'expired';

export type CheckResult = 'pass' | 'maintenance' | 'replaced';

export type AgeGroup = 'child' | 'adult' | 'elderly';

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
  responsibleId: string;
  responsibleName: string;
  checkItems: InspectionCheckItem[];
  createdAt: string;
}

export interface InspectionCheckItem {
  name: string;
  passed: boolean;
  remark: string;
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
  mainRoute: string;
  backupRoute: string;
  nightRoute: string;
  elderlyChildRoute: string;
}

export interface EscapePoint {
  id: string;
  type: 'exit' | 'assembly' | 'hazard';
  label: string;
  posX: number;
  posY: number;
  floor: number;
}

export interface DrillRecord {
  id: string;
  drillDate: string;
  plannedDate: string;
  participants: string;
  participantIds: string[];
  durationMin: number;
  evaluation: 'excellent' | 'good' | 'fair' | 'poor';
  objective: string;
  status: 'planned' | 'in_progress' | 'completed';
  responsibleId: string;
  responsibleName: string;
  review: DrillReview;
  notes: string;
}

export interface DrillReview {
  timeScore: number;
  attendanceScore: number;
  routeScore: number;
  gasClosedScore: number;
  kitCarriedScore: number;
  totalScore: number;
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

export interface FamilyMember {
  id: string;
  name: string;
  ageGroup: AgeGroup;
  age: number;
  isMobilityLimited: boolean;
  phone: string;
  relation: string;
  notes: string;
  createdAt: string;
}

export type TodoCategory = 'equipment' | 'inspection' | 'gas' | 'drill';

export type TodoPriority = 'urgent' | 'high' | 'medium' | 'low';

export interface TodoItem {
  id: string;
  category: TodoCategory;
  title: string;
  description: string;
  dueDate: string;
  priority: TodoPriority;
  relatedId: string;
  completed: boolean;
  completedAt: string;
  remindDays: number;
  responsibleId: string;
  responsibleName: string;
  createdAt: string;
}

export type ReminderLevel = 'urgent' | 'warning' | 'info';

export interface ReminderRule {
  id: string;
  category: TodoCategory;
  daysBefore: number;
  level: ReminderLevel;
  enabled: boolean;
}

export interface SafetyArchive {
  id: string;
  equipmentId: string;
  type: 'purchase_receipt' | 'maintenance_photo' | 'manual' | 'certificate' | 'inspection_photo';
  name: string;
  description: string;
  fileName: string;
  fileUrl: string;
  uploadDate: string;
  createdAt: string;
}

export type ProcurementStatus = 'suggested' | 'budgeted' | 'purchased' | 'disposed';

export interface ProcurementSuggestion {
  id: string;
  equipmentId: string;
  equipmentName: string;
  reason: string;
  budget: number;
  status: ProcurementStatus;
  oldEquipmentDisposal: string;
  purchaseDate: string;
  createdAt: string;
}

export type WorkOrderStatus = 'pending' | 'processing' | 'resolved' | 'closed';

export type WorkOrderSource = 'inspection' | 'gas';

export interface WorkOrder {
  id: string;
  source: WorkOrderSource;
  relatedId: string;
  title: string;
  description: string;
  status: WorkOrderStatus;
  assigneeId: string;
  assigneeName: string;
  resolvedAt: string;
  resolution: string;
  createdAt: string;
}

export interface HazardSource {
  id: string;
  name: string;
  type: 'kitchen_gas' | 'outlet' | 'clutter' | 'balcony_blockage' | 'other';
  location: string;
  floor: number;
  posX: number;
  posY: number;
  riskLevel: 'high' | 'medium' | 'low';
  description: string;
  escapePointId: string;
  status: 'active' | 'mitigated' | 'resolved';
  createdAt: string;
}

export interface InspectionTemplate {
  equipmentType: EquipmentType;
  items: InspectionTemplateItem[];
}

export interface InspectionTemplateItem {
  name: string;
  required: boolean;
  description: string;
}
