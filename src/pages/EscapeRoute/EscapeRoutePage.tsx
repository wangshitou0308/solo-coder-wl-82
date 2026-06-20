import { useState, useRef, useCallback, useMemo } from 'react';
import {
  DoorOpen,
  Users,
  AlertTriangle,
  Clock,
  Edit,
  Trash2,
  Plus,
  Save,
  Map,
  FileText,
  Edit3,
  Pencil,
  ChevronRight,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Drawer from '@/components/Drawer';
import Modal from '@/components/Modal';
import { useEscapeStore } from '@/store/escapeStore';
import { formatDate } from '@/utils/dateUtils';
import type { EscapeRoom, EscapePoint, DrillRecord } from '@/types';
import { cn } from '@/lib/utils';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 500;
const GRID_SIZE = 50;

type TabType = 'plan' | 'drill';
type PointType = 'exit' | 'assembly' | 'hazard';
type EvaluationType = 'excellent' | 'good' | 'fair' | 'poor';

interface DragState {
  type: 'room' | 'point' | null;
  id: string | null;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
}

const evaluationMap: Record<EvaluationType, { text: string; className: string }> = {
  excellent: { text: '优秀', className: 'bg-emerald-100 text-emerald-700' },
  good: { text: '良好', className: 'bg-blue-100 text-blue-700' },
  fair: { text: '一般', className: 'bg-yellow-100 text-yellow-700' },
  poor: { text: '较差', className: 'bg-red-100 text-red-700' },
};

const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

export default function EscapeRoutePage() {
  const [activeTab, setActiveTab] = useState<TabType>('plan');
  const [editMode, setEditMode] = useState(false);

  const escapeRooms = useEscapeStore((s) => s.escapeRooms);
  const escapePoints = useEscapeStore((s) => s.escapePoints);
  const drillRecords = useEscapeStore((s) => s.drillRecords);
  const addRoom = useEscapeStore((s) => s.addRoom);
  const updateRoom = useEscapeStore((s) => s.updateRoom);
  const updateRoomPosition = useEscapeStore((s) => s.updateRoomPosition);
  const addPoint = useEscapeStore((s) => s.addPoint);
  const updatePointPosition = useEscapeStore((s) => s.updatePointPosition);
  const addDrillRecord = useEscapeStore((s) => s.addDrillRecord);
  const updateDrillRecord = useEscapeStore((s) => s.updateDrillRecord);
  const deleteDrillRecord = useEscapeStore((s) => s.deleteDrillRecord);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<EscapeRoom | null>(null);
  const [roomForm, setRoomForm] = useState({
    name: '',
    floor: 1,
    description: '',
    posX: 100,
    posY: 100,
    width: 150,
    height: 120,
  });
  const [escapeSteps, setEscapeSteps] = useState<Record<string, string>>({});
  const [roomSavedMsg, setRoomSavedMsg] = useState<Record<string, boolean>>({});

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDrill, setEditingDrill] = useState<DrillRecord | null>(null);
  const [drillForm, setDrillForm] = useState({
    drillDate: formatDate(new Date().toISOString(), 'yyyy-MM-dd'),
    participants: '',
    durationMin: 2,
    evaluation: 'good' as EvaluationType,
    notes: '',
  });

  const svgRef = useRef<SVGSVGElement>(null);
  const dragState = useRef<DragState>({ type: null, id: null, startX: 0, startY: 0, origX: 0, origY: 0 });

  const allStepsInitialized = useRef(false);
  if (!allStepsInitialized.current) {
    const initial: Record<string, string> = {};
    escapeRooms.forEach((r) => {
      initial[r.id] = r.description;
    });
    setEscapeSteps((prev) => ({ ...initial, ...prev }));
    allStepsInitialized.current = true;
  }

  const openRoomDrawer = (room?: EscapeRoom) => {
    if (room) {
      setEditingRoom(room);
      setRoomForm({
        name: room.name,
        floor: room.floor,
        description: room.description,
        posX: room.posX,
        posY: room.posY,
        width: room.width,
        height: room.height,
      });
    } else {
      setEditingRoom(null);
      setRoomForm({
        name: '',
        floor: 1,
        description: '',
        posX: 100,
        posY: 100,
        width: 150,
        height: 120,
      });
    }
    setDrawerOpen(true);
  };

  const handleSaveRoom = () => {
    if (!roomForm.name.trim()) return;
    if (editingRoom) {
      updateRoom(editingRoom.id, {
        name: roomForm.name,
        floor: roomForm.floor,
        description: roomForm.description,
        posX: roomForm.posX,
        posY: roomForm.posY,
        width: roomForm.width,
        height: roomForm.height,
      });
    } else {
      addRoom({
        name: roomForm.name,
        floor: roomForm.floor,
        description: roomForm.description,
        posX: roomForm.posX,
        posY: roomForm.posY,
        width: roomForm.width,
        height: roomForm.height,
      });
    }
    setDrawerOpen(false);
  };

  const handleAddPoint = (type: PointType) => {
    const labelMap: Record<PointType, string> = {
      exit: '新出口',
      assembly: '新集合点',
      hazard: '新危险源',
    };
    addPoint({
      type,
      label: labelMap[type],
      posX: 280 + Math.random() * 40,
      posY: 220 + Math.random() * 40,
    });
  };

  const handleSaveSteps = (roomId: string) => {
    updateRoom(roomId, { description: escapeSteps[roomId] || '' });
    setRoomSavedMsg((prev) => ({ ...prev, [roomId]: true }));
    setTimeout(() => {
      setRoomSavedMsg((prev) => ({ ...prev, [roomId]: false }));
    }, 1500);
  };

  const handleMouseDown = (
    e: React.MouseEvent,
    type: 'room' | 'point',
    id: string,
    origX: number,
    origY: number
  ) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();
    dragState.current = {
      type,
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX,
      origY,
    };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const ds = dragState.current;
    if (!ds.type || !ds.id) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    let newX = Math.max(0, Math.min(CANVAS_WIDTH - 20, ds.origX + dx));
    let newY = Math.max(0, Math.min(CANVAS_HEIGHT - 20, ds.origY + dy));

    if (ds.type === 'room') {
      const room = escapeRooms.find((r) => r.id === ds.id);
      if (room) {
        newX = Math.max(0, Math.min(CANVAS_WIDTH - room.width, ds.origX + dx));
        newY = Math.max(0, Math.min(CANVAS_HEIGHT - room.height, ds.origY + dy));
      }
      updateRoomPosition(ds.id, newX, newY);
    } else if (ds.type === 'point') {
      updatePointPosition(ds.id, newX, newY);
    }
  }, [escapeRooms, updateRoomPosition, updatePointPosition]);

  const handleMouseUp = useCallback(() => {
    dragState.current = { type: null, id: null, startX: 0, startY: 0, origX: 0, origY: 0 };
  }, []);

  const svgMounted = useRef(false);
  if (!svgMounted.current && typeof window !== 'undefined') {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    svgMounted.current = true;
  }

  const escapePaths = useMemo(() => {
    const exits = escapePoints.filter((p) => p.type === 'exit');
    if (exits.length === 0) return [];

    const paths: { from: { x: number; y: number }; to: { x: number; y: number } }[] = [];

    escapeRooms.forEach((room) => {
      const roomCenter = {
        x: room.posX + room.width / 2,
        y: room.posY + room.height / 2,
      };

      let nearest = exits[0];
      let minDist = Infinity;
      exits.forEach((exit) => {
        const d = Math.hypot(exit.posX - roomCenter.x, exit.posY - roomCenter.y);
        if (d < minDist) {
          minDist = d;
          nearest = exit;
        }
      });

      paths.push({ from: roomCenter, to: { x: nearest.posX, y: nearest.posY } });
    });

    return paths;
  }, [escapeRooms, escapePoints]);

  const openDrillModal = (drill?: DrillRecord) => {
    if (drill) {
      setEditingDrill(drill);
      setDrillForm({
        drillDate: drill.drillDate,
        participants: drill.participants,
        durationMin: drill.durationMin,
        evaluation: drill.evaluation,
        notes: drill.notes,
      });
    } else {
      setEditingDrill(null);
      setDrillForm({
        drillDate: formatDate(new Date().toISOString(), 'yyyy-MM-dd'),
        participants: '',
        durationMin: 2,
        evaluation: 'good',
        notes: '',
      });
    }
    setModalOpen(true);
  };

  const handleSaveDrill = () => {
    if (!drillForm.drillDate) return;
    if (editingDrill) {
      updateDrillRecord(editingDrill.id, { ...drillForm });
    } else {
      addDrillRecord({ ...drillForm });
    }
  };

  const getInitials = (name: string): string => {
    const trimmed = name.trim();
    if (!trimmed) return '?';
    return trimmed.charAt(0);
  };

  const renderParticipantAvatars = (participantsStr: string) => {
    const names = participantsStr.split(/[,，、]/).map((s) => s.trim()).filter(Boolean);
    const display = names.slice(0, 5);
    const rest = names.length - display.length;

    const colors = [
      'bg-fire-500',
      'bg-safety-500',
      'bg-blue-500',
      'bg-purple-500',
      'bg-amber-500',
    ];

    return (
      <div className="flex -space-x-2">
        {display.map((name, i) => (
          <div
            key={i}
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold border-2 border-white shadow-sm',
              colors[i % colors.length]
            )}
            title={name}
          >
            {getInitials(name)}
          </div>
        ))}
        {rest > 0 && (
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-semibold border-2 border-white shadow-sm">
            +{rest}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="逃生路线管理"
        description="规划家庭逃生平面图，记录火灾演练情况"
      />

      <div className="flex items-center gap-1 bg-white rounded-xl p-1.5 shadow-sm w-fit">
        <button
          onClick={() => setActiveTab('plan')}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all',
            activeTab === 'plan'
              ? 'bg-safety-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-50'
          )}
        >
          <Map className="w-4 h-4" />
          逃生平面图
        </button>
        <button
          onClick={() => setActiveTab('drill')}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all',
            activeTab === 'drill'
              ? 'bg-safety-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-50'
          )}
        >
          <FileText className="w-4 h-4" />
          演练记录
        </button>
      </div>

      {activeTab === 'plan' ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">逃生平面图规划</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                绘制房间布局、出口位置、集合点和危险源，规划最佳逃生路径
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setEditMode(!editMode)}
                className={cn(
                  'btn-primary text-sm',
                  editMode
                    ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-300'
                    : 'btn-outline'
                )}
              >
                <Edit3 className="w-4 h-4" />
                {editMode ? '退出编辑' : '编辑模式'}
              </button>
              <div className="h-6 w-px bg-slate-200 mx-1" />
              <button
                onClick={() => handleAddPoint('exit')}
                className="btn-safety text-sm"
                disabled={!editMode}
              >
                <DoorOpen className="w-4 h-4" />
                新增出口
              </button>
              <button
                onClick={() => handleAddPoint('assembly')}
                className="btn-safety text-sm"
                disabled={!editMode}
              >
                <Users className="w-4 h-4" />
                新增集合点
              </button>
              <button
                onClick={() => handleAddPoint('hazard')}
                className="btn-danger text-sm"
                disabled={!editMode}
              >
                <AlertTriangle className="w-4 h-4" />
                新增危险源
              </button>
              <div className="h-6 w-px bg-slate-200 mx-1" />
              <button
                onClick={() => openRoomDrawer()}
                className="btn-fire text-sm"
                disabled={!editMode}
              >
                <Plus className="w-4 h-4" />
                新增房间
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[auto_1fr] gap-6">
            <div className="card-base p-5 w-fit">
              <svg
                ref={svgRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="rounded-lg border border-slate-200 select-none"
                style={{
                  background: '#ffffff',
                  cursor: editMode ? 'default' : 'default',
                }}
              >
                <defs>
                  <pattern
                    id="grid"
                    width={GRID_SIZE}
                    height={GRID_SIZE}
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                  </pattern>
                  <marker
                    id="arrowhead"
                    markerWidth="10"
                    markerHeight="7"
                    refX="9"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" />
                  </marker>
                </defs>

                <rect width={CANVAS_WIDTH} height={CANVAS_HEIGHT} fill="url(#grid)" />

                {escapePaths.map((path, i) => {
                  const midX = (path.from.x + path.to.x) / 2;
                  const midY = (path.from.y + path.to.y) / 2 - 5;
                  return (
                    <line
                      key={i}
                      x1={path.from.x}
                      y1={path.from.y}
                      x2={path.to.x}
                      y2={path.to.y}
                      stroke="#ef4444"
                      strokeWidth="2"
                      strokeDasharray="8,4"
                      markerEnd="url(#arrowhead)"
                      opacity="0.7"
                    >
                      <title>逃生路径</title>
                    </line>
                  );
                })}

                {escapeRooms.map((room) => (
                  <g
                    key={room.id}
                    style={{
                      cursor: editMode ? 'move' : 'pointer',
                    }}
                    onMouseDown={(e) => handleMouseDown(e, 'room', room.id, room.posX, room.posY)}
                    onDoubleClick={() => openRoomDrawer(room)}
                  >
                    <rect
                      x={room.posX}
                      y={room.posY}
                      width={room.width}
                      height={room.height}
                      fill="#dbeafe"
                      stroke="#3b82f6"
                      strokeWidth="2"
                      rx="4"
                      className="transition-all"
                    />
                    <text
                      x={room.posX + 8}
                      y={room.posY + 20}
                      fontSize="13"
                      fontWeight="600"
                      fill="#1e40af"
                      pointerEvents="none"
                    >
                      {room.name}
                    </text>
                    <text
                      x={room.posX + room.width - 8}
                      y={room.posY + room.height - 8}
                      fontSize="10"
                      fill="#64748b"
                      textAnchor="end"
                      pointerEvents="none"
                    >
                      {room.width}x{room.height}
                    </text>
                  </g>
                ))}

                {escapePoints.map((point) => {
                  if (point.type === 'exit') {
                    return (
                      <g
                        key={point.id}
                        style={{ cursor: editMode ? 'move' : 'pointer' }}
                        onMouseDown={(e) =>
                          handleMouseDown(e, 'point', point.id, point.posX, point.posY)
                        }
                      >
                        <circle
                          cx={point.posX}
                          cy={point.posY}
                          r="22"
                          fill="#10b981"
                          stroke="#059669"
                          strokeWidth="2"
                        />
                        <circle
                          cx={point.posX}
                          cy={point.posY}
                          r="14"
                          fill="white"
                          opacity="0.3"
                        />
                        <text
                          x={point.posX}
                          y={point.posY + 5}
                          fontSize="14"
                          fontWeight="700"
                          fill="white"
                          textAnchor="middle"
                          pointerEvents="none"
                        >
                          出
                        </text>
                        <title>{point.label}</title>
                      </g>
                    );
                  }
                  if (point.type === 'assembly') {
                    const size = 38;
                    const x = point.posX - size / 2;
                    const y = point.posY - size / 2;
                    return (
                      <g
                        key={point.id}
                        style={{ cursor: editMode ? 'move' : 'pointer' }}
                        onMouseDown={(e) =>
                          handleMouseDown(e, 'point', point.id, point.posX, point.posY)
                        }
                      >
                        <rect
                          x={x}
                          y={y}
                          width={size}
                          height={size}
                          fill="#3b82f6"
                          stroke="#1d4ed8"
                          strokeWidth="2"
                          rx="4"
                        />
                        <text
                          x={point.posX}
                          y={point.posY + 5}
                          fontSize="14"
                          fontWeight="700"
                          fill="white"
                          textAnchor="middle"
                          pointerEvents="none"
                        >
                          集
                        </text>
                        <title>{point.label}</title>
                      </g>
                    );
                  }
                  if (point.type === 'hazard') {
                    const size = 44;
                    const points = `${point.posX},${point.posY - size / 2} ${
                      point.posX + size / 2
                    },${point.posY} ${point.posX},${point.posY + size / 2} ${
                      point.posX - size / 2
                    },${point.posY}`;
                    return (
                      <g
                        key={point.id}
                        style={{ cursor: editMode ? 'move' : 'pointer' }}
                        onMouseDown={(e) =>
                          handleMouseDown(e, 'point', point.id, point.posX, point.posY)
                        }
                      >
                        <polygon
                          points={points}
                          fill="#ef4444"
                          stroke="#dc2626"
                          strokeWidth="2"
                        />
                        <text
                          x={point.posX}
                          y={point.posY + 6}
                          fontSize="16"
                          fontWeight="800"
                          fill="white"
                          textAnchor="middle"
                          pointerEvents="none"
                        >
                          !
                        </text>
                        <title>{point.label}</title>
                      </g>
                    );
                  }
                  return null;
                })}

                <g transform={`translate(${CANVAS_WIDTH - 155}, ${CANVAS_HEIGHT - 125})`}>
                  <rect
                    width="145"
                    height="115"
                    fill="white"
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    rx="6"
                    opacity="0.95"
                  />
                  <text x="12" y="20" fontSize="12" fontWeight="600" fill="#334155">
                    图例说明
                  </text>
                  <circle cx="22" cy="42" r="8" fill="#10b981" />
                  <text x="38" y="46" fontSize="11" fill="#475569">
                    出口
                  </text>
                  <rect x="14" y="56" width="16" height="16" fill="#3b82f6" rx="2" />
                  <text x="38" y="68" fontSize="11" fill="#475569">
                    集合点
                  </text>
                  <polygon
                    points="22,80 30,88 22,96 14,88"
                    fill="#ef4444"
                  />
                  <text x="38" y="91" fontSize="11" fill="#475569">
                    危险源
                  </text>
                  <line
                    x1="14"
                    y1="106"
                    x2="30"
                    y2="106"
                    stroke="#ef4444"
                    strokeWidth="2"
                    strokeDasharray="4,2"
                  />
                  <text x="38" y="110" fontSize="11" fill="#475569">
                    逃生路径
                  </text>
                </g>
              </svg>

              {editMode && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
                  <Pencil className="w-4 h-4 inline mr-2 -mt-0.5" />
                  编辑模式：拖拽房间和标记点调整位置，双击房间编辑详情
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
                <ChevronRight className="w-5 h-5 text-safety-600" />
                房间逃生说明
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {escapeRooms.map((room) => (
                  <div key={room.id} className="card-base p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                          <span className="text-blue-600 text-sm font-bold">
                            {room.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-800 text-sm">
                            {room.name}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {room.floor}层 · {room.width}×{room.height}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => openRoomDrawer(room)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                        title="编辑房间"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      value={escapeSteps[room.id] ?? room.description}
                      onChange={(e) =>
                        setEscapeSteps((prev) => ({
                          ...prev,
                          [room.id]: e.target.value,
                        }))
                      }
                      className="input-base resize-none min-h-[80px] text-sm"
                      placeholder="输入该房间的逃生步骤说明..."
                    />
                    <div className="mt-2 flex items-center justify-between">
                      {roomSavedMsg[room.id] ? (
                        <span className="text-xs text-green-600 font-medium">
                          ✓ 已保存
                        </span>
                      ) : (
                        <span />
                      )}
                      <button
                        onClick={() => handleSaveSteps(room.id)}
                        className="btn-safety text-xs py-1.5 px-3"
                      >
                        <Save className="w-3.5 h-3.5" />
                        保存
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">演练记录</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                记录每次家庭火灾逃生演练情况，持续改进应急预案
              </p>
            </div>
            <button onClick={() => openDrillModal()} className="btn-fire text-sm">
              <Plus className="w-4 h-4" />
              新增演练记录
            </button>
          </div>

          {drillRecords.length === 0 ? (
            <div className="card-base p-12 text-center">
              <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">暂无演练记录，点击右上角按钮新增</p>
            </div>
          ) : (
            <div className="space-y-4">
              {drillRecords.map((drill) => {
                const dateObj = new Date(drill.drillDate);
                const day = dateObj.getDate();
                const month = monthNames[dateObj.getMonth()];
                const year = dateObj.getFullYear();
                const evalConfig = evaluationMap[drill.evaluation];

                return (
                  <div
                    key={drill.id}
                    className="card-base p-5 flex items-start gap-5 hover:translate-x-0.5"
                  >
                    <div className="flex flex-col items-center justify-center w-20 shrink-0 border-r border-slate-100 pr-5">
                      <div className="text-3xl font-bold text-slate-800 leading-none">
                        {day}
                      </div>
                      <div className="text-sm text-slate-500 mt-1">{month}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{year}</div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-4 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-600 font-medium">
                              参与人员：
                            </span>
                            {renderParticipantAvatars(drill.participants)}
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-600 text-sm">
                            <Clock className="w-4 h-4 text-slate-400" />
                            耗时 <span className="font-semibold">{drill.durationMin}</span> 分钟
                          </div>
                          <span
                            className={cn(
                              'badge-base text-xs font-semibold',
                              evalConfig.className
                            )}
                          >
                            {evalConfig.text}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openDrillModal(drill)}
                            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                            title="编辑"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('确定删除这条演练记录吗？')) {
                                deleteDrillRecord(drill.id);
                              }
                            }}
                            className="p-2 rounded-lg text-slate-400 hover:text-fire-600 hover:bg-fire-50 transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {drill.notes && (
                        <p className="text-sm text-slate-500 bg-slate-50 rounded-lg p-3 leading-relaxed">
                          {drill.notes}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingRoom ? '编辑房间' : '新增房间'}
      >
        <div className="space-y-5">
          <div>
            <label className="label-base">房间名称</label>
            <input
              type="text"
              className="input-base"
              placeholder="如：主卧、客厅、厨房"
              value={roomForm.name}
              onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">楼层</label>
            <input
              type="number"
              min="1"
              className="input-base"
              value={roomForm.floor}
              onChange={(e) =>
                setRoomForm({ ...roomForm, floor: parseInt(e.target.value) || 1 })
              }
            />
          </div>

          <div>
            <label className="label-base">描述文字</label>
            <textarea
              className="input-base resize-none min-h-[90px]"
              placeholder="房间逃生说明，如：从卧室门进入客厅..."
              value={roomForm.description}
              onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-xl space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <Map className="w-4 h-4 text-slate-400" />
              位置和尺寸
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">X 坐标</label>
                <input
                  type="number"
                  className="input-base bg-white"
                  value={roomForm.posX}
                  disabled
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Y 坐标</label>
                <input
                  type="number"
                  className="input-base bg-white"
                  value={roomForm.posY}
                  disabled
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">宽度</label>
                <input
                  type="number"
                  className="input-base bg-white"
                  value={roomForm.width}
                  disabled
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">高度</label>
                <input
                  type="number"
                  className="input-base bg-white"
                  value={roomForm.height}
                  disabled
                />
              </div>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <Edit3 className="w-3.5 h-3.5" />
              在编辑模式下拖拽房间可调整位置
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button onClick={() => setDrawerOpen(false)} className="btn-outline text-sm">
              取消
            </button>
            <button onClick={handleSaveRoom} className="btn-safety text-sm">
              <Save className="w-4 h-4" />
              保存
            </button>
          </div>
        </div>
      </Drawer>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleSaveDrill}
        title={editingDrill ? '编辑演练记录' : '新增演练记录'}
        confirmText="保存记录"
      >
        <div className="space-y-4">
          <div>
            <label className="label-base">演练日期</label>
            <input
              type="date"
              className="input-base"
              value={drillForm.drillDate}
              onChange={(e) => setDrillForm({ ...drillForm, drillDate: e.target.value })}
            />
          </div>

          <div>
            <label className="label-base">参与人员（用逗号分隔）</label>
            <input
              type="text"
              className="input-base"
              placeholder="如：爸爸、妈妈、小明"
              value={drillForm.participants}
              onChange={(e) =>
                setDrillForm({ ...drillForm, participants: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label-base">耗时（分钟）</label>
            <input
              type="number"
              min="0"
              step="0.1"
              className="input-base"
              value={drillForm.durationMin}
              onChange={(e) =>
                setDrillForm({
                  ...drillForm,
                  durationMin: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>

          <div>
            <label className="label-base">评估结果</label>
            <select
              className="input-base"
              value={drillForm.evaluation}
              onChange={(e) =>
                setDrillForm({
                  ...drillForm,
                  evaluation: e.target.value as EvaluationType,
                })
              }
            >
              <option value="excellent">优秀</option>
              <option value="good">良好</option>
              <option value="fair">一般</option>
              <option value="poor">较差</option>
            </select>
          </div>

          <div>
            <label className="label-base">备注</label>
            <textarea
              className="input-base resize-none min-h-[90px]"
              placeholder="演练过程中发现的问题和改进建议..."
              value={drillForm.notes}
              onChange={(e) => setDrillForm({ ...drillForm, notes: e.target.value })}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
