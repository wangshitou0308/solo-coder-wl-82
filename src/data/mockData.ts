import type {
  Equipment,
  InspectionRecord,
  EscapeRoom,
  EscapePoint,
  DrillRecord,
  GasValve,
  GasInspection
} from '../types';

export const mockEquipments: Equipment[] = [
  {
    id: 'eq-001',
    name: '干粉灭火器',
    type: 'fire_extinguisher',
    model: 'MFZ/ABC4',
    location: '客厅墙角',
    purchaseDate: '2024-01-15',
    expireDate: '2026-01-14',
    checkCycleDays: 30,
    lastCheckDate: '2026-05-20',
    status: 'normal',
    notes: '压力正常，标签完好',
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'eq-002',
    name: '独立式烟感报警器',
    type: 'smoke_alarm',
    model: 'JTY-GD-SA1201',
    location: '主卧天花板',
    purchaseDate: '2023-06-10',
    expireDate: '2026-06-09',
    checkCycleDays: 15,
    lastCheckDate: '2026-05-10',
    status: 'warning',
    notes: '电池电量偏低，需近期更换',
    createdAt: '2023-06-10T14:30:00Z'
  },
  {
    id: 'eq-003',
    name: '燃气报警器',
    type: 'gas_alarm',
    model: 'QT-100',
    location: '厨房吊柜下方',
    purchaseDate: '2022-03-20',
    expireDate: '2025-03-19',
    checkCycleDays: 7,
    lastCheckDate: '2026-04-15',
    status: 'expired',
    notes: '已超期，建议立即更换',
    createdAt: '2022-03-20T09:15:00Z'
  },
  {
    id: 'eq-004',
    name: '逃生绳',
    type: 'escape_rope',
    model: 'YS-15M',
    location: '阳台储物柜',
    purchaseDate: '2024-08-01',
    expireDate: '2029-07-31',
    checkCycleDays: 90,
    lastCheckDate: '2026-05-01',
    status: 'normal',
    notes: '绳体无磨损，挂钩牢固',
    createdAt: '2024-08-01T16:45:00Z'
  },
  {
    id: 'eq-005',
    name: '灭火毯',
    type: 'fire_blanket',
    model: 'MHB-1.5x1.5',
    location: '厨房门后',
    purchaseDate: '2024-11-20',
    expireDate: '2027-11-19',
    checkCycleDays: 180,
    lastCheckDate: '2026-03-20',
    status: 'normal',
    notes: '包装完好，未拆封',
    createdAt: '2024-11-20T11:20:00Z'
  },
  {
    id: 'eq-006',
    name: '二氧化碳灭火器',
    type: 'fire_extinguisher',
    model: 'MT/3',
    location: '书房门口',
    purchaseDate: '2023-12-05',
    expireDate: '2025-12-04',
    checkCycleDays: 30,
    lastCheckDate: '2025-11-01',
    status: 'expired',
    notes: '压力表指示异常，已过期',
    createdAt: '2023-12-05T08:50:00Z'
  }
];

export const mockInspectionRecords: InspectionRecord[] = [
  {
    id: 'ir-001',
    equipmentId: 'eq-001',
    checkDate: '2026-05-20',
    result: 'pass',
    notes: '外观完好，压力值在绿色区域，喷管无堵塞',
    responsibleId: '',
    responsibleName: '',
    checkItems: [],
    createdAt: '2026-05-20T09:30:00Z'
  },
  {
    id: 'ir-002',
    equipmentId: 'eq-002',
    checkDate: '2026-05-10',
    result: 'maintenance',
    notes: '测试按钮响应正常，但低电量指示灯闪烁',
    responsibleId: '',
    responsibleName: '',
    checkItems: [],
    createdAt: '2026-05-10T10:15:00Z'
  },
  {
    id: 'ir-003',
    equipmentId: 'eq-001',
    checkDate: '2026-04-20',
    result: 'pass',
    notes: '月度例行检查，一切正常',
    responsibleId: '',
    responsibleName: '',
    checkItems: [],
    createdAt: '2026-04-20T14:00:00Z'
  },
  {
    id: 'ir-004',
    equipmentId: 'eq-004',
    checkDate: '2026-05-01',
    result: 'pass',
    notes: '展开检查，无断裂磨损迹象',
    responsibleId: '',
    responsibleName: '',
    checkItems: [],
    createdAt: '2026-05-01T16:30:00Z'
  },
  {
    id: 'ir-005',
    equipmentId: 'eq-003',
    checkDate: '2026-04-15',
    result: 'replaced',
    notes: '设备已过期，已申请采购新设备',
    responsibleId: '',
    responsibleName: '',
    checkItems: [],
    createdAt: '2026-04-15T11:45:00Z'
  },
  {
    id: 'ir-006',
    equipmentId: 'eq-005',
    checkDate: '2026-03-20',
    result: 'pass',
    notes: '外包装完整，密封良好',
    responsibleId: '',
    responsibleName: '',
    checkItems: [],
    createdAt: '2026-03-20T08:20:00Z'
  }
];

export const mockEscapeRooms: EscapeRoom[] = [
  {
    id: 'room-001',
    name: '主卧',
    floor: 1,
    description: '从卧室门进入客厅，再经由大门逃生；如门被堵，使用阳台逃生绳',
    posX: 50,
    posY: 50,
    width: 180,
    height: 140,
    mainRoute: '',
    backupRoute: '',
    nightRoute: '',
    elderlyChildRoute: ''
  },
  {
    id: 'room-002',
    name: '客厅',
    floor: 1,
    description: '直接从正门逃生；如正门无法通行，从阳台使用逃生绳',
    posX: 280,
    posY: 50,
    width: 220,
    height: 180,
    mainRoute: '',
    backupRoute: '',
    nightRoute: '',
    elderlyChildRoute: ''
  },
  {
    id: 'room-003',
    name: '厨房',
    floor: 1,
    description: '关闭燃气阀门后，从厨房门进入客厅逃生',
    posX: 50,
    posY: 230,
    width: 180,
    height: 120,
    mainRoute: '',
    backupRoute: '',
    nightRoute: '',
    elderlyChildRoute: ''
  },
  {
    id: 'room-004',
    name: '书房',
    floor: 1,
    description: '从书房门进入客厅逃生；窗户可作为备用出口',
    posX: 280,
    posY: 280,
    width: 160,
    height: 120,
    mainRoute: '',
    backupRoute: '',
    nightRoute: '',
    elderlyChildRoute: ''
  }
];

export const mockEscapePoints: EscapePoint[] = [
  {
    id: 'point-001',
    type: 'exit',
    label: '住宅正门',
    posX: 500,
    posY: 150,
    floor: 1
  },
  {
    id: 'point-002',
    type: 'exit',
    label: '客厅阳台',
    posX: 400,
    posY: 30,
    floor: 1
  },
  {
    id: 'point-003',
    type: 'assembly',
    label: '小区广场集合点',
    posX: 550,
    posY: 380,
    floor: 1
  },
  {
    id: 'point-004',
    type: 'hazard',
    label: '厨房燃气管道',
    posX: 140,
    posY: 290,
    floor: 1
  }
];

export const mockDrillRecords: DrillRecord[] = [
  {
    id: 'drill-001',
    drillDate: '2026-05-15',
    plannedDate: '2026-05-15',
    participants: '爸爸、妈妈、小明',
    participantIds: [],
    durationMin: 2.5,
    evaluation: 'good',
    objective: '',
    status: 'completed',
    responsibleId: '',
    responsibleName: '',
    review: {
      timeScore: 0,
      attendanceScore: 0,
      routeScore: 0,
      gasClosedScore: 0,
      kitCarriedScore: 0,
      totalScore: 0
    },
    notes: '整体配合良好，小明对逃生路线熟悉度需要加强'
  },
  {
    id: 'drill-002',
    drillDate: '2026-03-20',
    plannedDate: '2026-03-20',
    participants: '全家四口人',
    participantIds: [],
    durationMin: 3.2,
    evaluation: 'fair',
    objective: '',
    status: 'completed',
    responsibleId: '',
    responsibleName: '',
    review: {
      timeScore: 0,
      attendanceScore: 0,
      routeScore: 0,
      gasClosedScore: 0,
      kitCarriedScore: 0,
      totalScore: 0
    },
    notes: '厨房门通道有杂物堆放，已清理'
  },
  {
    id: 'drill-003',
    drillDate: '2026-01-10',
    plannedDate: '2026-01-10',
    participants: '爸爸、妈妈、小明、奶奶',
    participantIds: [],
    durationMin: 1.8,
    evaluation: 'excellent',
    objective: '',
    status: 'completed',
    responsibleId: '',
    responsibleName: '',
    review: {
      timeScore: 0,
      attendanceScore: 0,
      routeScore: 0,
      gasClosedScore: 0,
      kitCarriedScore: 0,
      totalScore: 0
    },
    notes: '所有成员均按预定路线顺利逃生'
  }
];

export const mockGasValves: GasValve[] = [
  {
    id: 'valve-001',
    name: '主进气阀',
    location: '厨房橱柜下方左侧',
    pipeRoute: '外墙 -> 主阀 -> 灶台分支 -> 热水器分支',
    lastInspection: '2026-04-10',
    cycleDays: 30,
    status: 'normal',
    notes: '阀门开关灵活，无明显锈蚀'
  },
  {
    id: 'valve-002',
    name: '灶台控制阀',
    location: '灶台后方墙面',
    pipeRoute: '主阀分支 -> 灶台控制阀 -> 双灶头',
    lastInspection: '2026-04-10',
    cycleDays: 30,
    status: 'normal',
    notes: '连接软管检查无裂纹'
  },
  {
    id: 'valve-003',
    name: '热水器控制阀',
    location: '阳台热水器旁',
    pipeRoute: '主阀分支 -> 热水器控制阀 -> 燃气热水器',
    lastInspection: '2026-02-15',
    cycleDays: 30,
    status: 'pending',
    notes: '已超过检测周期，建议尽快安排检测'
  },
  {
    id: 'valve-004',
    name: '备用接口阀',
    location: '厨房吊柜内',
    pipeRoute: '主阀分支 -> 备用接口（目前关闭）',
    lastInspection: '2025-12-01',
    cycleDays: 90,
    status: 'repair',
    notes: '阀门手柄松动，需要联系维修人员紧固'
  }
];

export const mockGasInspections: GasInspection[] = [
  {
    id: 'gi-001',
    valveId: 'valve-001',
    inspectDate: '2026-04-10',
    result: '正常',
    inspector: '王师傅（燃气公司）',
    notes: '肥皂水检测无漏气，压力稳定'
  },
  {
    id: 'gi-002',
    valveId: 'valve-002',
    inspectDate: '2026-04-10',
    result: '正常',
    inspector: '王师傅（燃气公司）',
    notes: '接头处无渗漏，软管使用年限正常'
  },
  {
    id: 'gi-003',
    valveId: 'valve-003',
    inspectDate: '2026-02-15',
    result: '正常',
    inspector: '用户自检',
    notes: '外观检查无异常，需专业检测'
  },
  {
    id: 'gi-004',
    valveId: 'valve-004',
    inspectDate: '2025-12-01',
    result: '需维修',
    inspector: '李师傅（物业）',
    notes: '手柄松动，已登记维修工单'
  },
  {
    id: 'gi-005',
    valveId: 'valve-001',
    inspectDate: '2026-03-10',
    result: '正常',
    inspector: '用户自检',
    notes: '月度自检，阀门状态良好'
  }
];
