import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle,
  AlertTriangle,
  Target,
  Calendar,
  Users,
  Clock,
  ClipboardCheck,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useEquipmentStore } from '@/store/equipmentStore';
import { useEscapeStore } from '@/store/escapeStore';
import { useInspectionStore } from '@/store/inspectionStore';
import { formatDate, addDays, daysFromNow, getToday } from '@/utils/dateUtils';
import { calculateCoverage, calculateSafetyScore } from '@/utils/statsUtils';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';
import { cn } from '@/lib/utils';

interface CheckPlanItem {
  id: string;
  name: string;
  nextCheckDate: string;
  daysLeft: number;
  isOverdue: boolean;
}

interface EvaluationConfig {
  text: string;
  className: string;
}

const evaluationMap: Record<string, EvaluationConfig> = {
  excellent: { text: '优秀', className: 'text-green-600 bg-green-50' },
  good: { text: '良好', className: 'text-safety-600 bg-safety-50' },
  fair: { text: '一般', className: 'text-orange-600 bg-orange-50' },
  poor: { text: '较差', className: 'text-fire-600 bg-fire-50' },
};

const PIE_COLORS = ['#43A047', '#FB8C00', '#E53935'];

const RADIUS = 48;
const STROKE_WIDTH = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function SafetyScoreRing({ score }: { score: number }) {
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;

  return (
    <div className="relative shrink-0">
      <svg width={RADIUS * 2 + STROKE_WIDTH * 2} height={RADIUS * 2 + STROKE_WIDTH * 2}>
        <circle
          cx={RADIUS + STROKE_WIDTH}
          cy={RADIUS + STROKE_WIDTH}
          r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={STROKE_WIDTH}
        />
        <circle
          cx={RADIUS + STROKE_WIDTH}
          cy={RADIUS + STROKE_WIDTH}
          r={RADIUS}
          fill="none"
          stroke="#ffffff"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${RADIUS + STROKE_WIDTH} ${RADIUS + STROKE_WIDTH})`}
          style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-white">{score}</span>
        <span className="text-xs text-white/80">安全评分</span>
      </div>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 6) return '凌晨好';
  if (hour < 12) return '上午好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { equipments } = useEquipmentStore();
  const { drillRecords } = useEscapeStore();
  const { inspectionRecords } = useInspectionStore();

  const stats = useMemo(() => {
    const total = equipments.length;
    const normal = equipments.filter((e) => e.status === 'normal').length;
    const warning = equipments.filter((e) => e.status === 'warning').length;
    const expired = equipments.filter((e) => e.status === 'expired').length;
    const coverage = calculateCoverage(total, normal);

    const pendingCheck = equipments.filter((eq) => {
      const daysSinceLastCheck = daysFromNow(eq.lastCheckDate);
      return daysSinceLastCheck > eq.checkCycleDays;
    }).length;

    const score = calculateSafetyScore({ expired, warning, normal, pendingCheck });

    return { total, normal, warning, expired, coverage, score };
  }, [equipments]);

  const riskEquipments = useMemo(() => {
    return equipments.filter(
      (e) => e.status === 'expired' || e.status === 'warning'
    );
  }, [equipments]);

  const checkPlans = useMemo((): CheckPlanItem[] => {
    const today = getToday();
    return equipments
      .map((eq) => {
        const nextCheckDate = addDays(eq.lastCheckDate, eq.checkCycleDays);
        const daysLeft = daysFromNow(nextCheckDate);
        return {
          id: eq.id,
          name: eq.name,
          nextCheckDate,
          daysLeft,
          isOverdue: daysLeft < 0,
        };
      })
      .filter((item) => item.daysLeft <= 7)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [equipments]);

  const recentDrills = useMemo(() => {
    return [...drillRecords]
      .sort((a, b) => new Date(b.drillDate).getTime() - new Date(a.drillDate).getTime())
      .slice(0, 3);
  }, [drillRecords]);

  const pieData = useMemo(() => {
    return [
      { name: '正常', value: stats.normal },
      { name: '临期', value: stats.warning },
      { name: '过期', value: stats.expired },
    ];
  }, [stats]);

  const todayFormatted = formatDate(getToday(), 'yyyy年MM月dd日 EEEE');

  return (
    <div className="space-y-6">
      <div
        className="card-base overflow-hidden animate-fade-in-up"
        style={{ animationDelay: '0ms' }}
      >
        <div className="bg-gradient-to-r from-fire-500 to-fire-700 p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="text-white min-w-0">
              <h2 className="text-2xl md:text-3xl font-bold mb-2">
                {getGreeting()}，欢迎回来
              </h2>
              <p className="text-white/80 flex items-center gap-2 text-sm md:text-base">
                <Calendar className="w-4 h-4 shrink-0" />
                <span>{todayFormatted}</span>
              </p>
              <p className="text-white/70 mt-3 text-sm">
                今日共 {stats.total} 件器材，{' '}
                <span className="font-medium">
                  {stats.normal} 件正常，{stats.warning + stats.expired} 件需关注
                </span>
              </p>
            </div>
            <SafetyScoreRing score={stats.score} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <div className="animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          <StatCard
            title="器材总数"
            value={stats.total}
            color="blue"
            icon={<ShieldAlert className="w-7 h-7" />}
          />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: '160ms' }}>
          <StatCard
            title="正常数量"
            value={stats.normal}
            color="green"
            icon={<CheckCircle className="w-7 h-7" />}
          />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: '240ms' }}>
          <StatCard
            title="临期/过期"
            value={stats.warning + stats.expired}
            color="red"
            icon={<AlertTriangle className="w-7 h-7" />}
          />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: '320ms' }}>
          <StatCard
            title="器材覆盖率"
            value={stats.coverage}
            suffix="%"
            color="blue"
            icon={<Target className="w-7 h-7" />}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        <div
          className="lg:col-span-2 card-base p-5 md:p-6 animate-fade-in-up"
          style={{ animationDelay: '400ms' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-fire-500" />
              风险预警
            </h3>
            <span className="text-sm text-slate-500">
              共 {riskEquipments.length} 条
            </span>
          </div>

          {riskEquipments.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
              <p>暂无风险器材，状态良好</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-5 md:-mx-6">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="text-left text-sm text-slate-500 border-b border-slate-100">
                    <th className="font-medium px-5 md:px-6 py-3">器材名称</th>
                    <th className="font-medium px-5 md:px-6 py-3">型号</th>
                    <th className="font-medium px-5 md:px-6 py-3">放置位置</th>
                    <th className="font-medium px-5 md:px-6 py-3">有效期限</th>
                    <th className="font-medium px-5 md:px-6 py-3">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {riskEquipments.map((eq) => (
                    <tr
                      key={eq.id}
                      onClick={() => navigate('/equipment')}
                      className={cn(
                        'border-b border-slate-50 cursor-pointer transition-colors',
                        eq.status === 'expired'
                          ? 'bg-fire-50/60 hover:bg-fire-50'
                          : 'bg-orange-50/60 hover:bg-orange-50'
                      )}
                    >
                      <td className="px-5 md:px-6 py-3.5 font-medium text-slate-800">
                        {eq.name}
                      </td>
                      <td className="px-5 md:px-6 py-3.5 text-slate-600 text-sm">
                        {eq.model}
                      </td>
                      <td className="px-5 md:px-6 py-3.5 text-slate-600 text-sm">
                        {eq.location}
                      </td>
                      <td className="px-5 md:px-6 py-3.5 text-sm">
                        <span
                          className={cn(
                            eq.status === 'expired'
                              ? 'text-fire-600 font-medium'
                              : 'text-orange-600'
                          )}
                        >
                          {formatDate(eq.expireDate)}
                        </span>
                      </td>
                      <td className="px-5 md:px-6 py-3.5">
                        <StatusBadge status={eq.status} type="equipment" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div
          className="card-base p-5 md:p-6 animate-fade-in-up"
          style={{ animationDelay: '480ms' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-safety-500" />
              检查计划
            </h3>
            <span className="text-sm text-slate-500">未来 7 天</span>
          </div>

          {checkPlans.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>近期暂无检查任务</p>
            </div>
          ) : (
            <div className="relative pl-2">
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-slate-200" />
              <ul className="space-y-5">
                {checkPlans.map((item) => (
                  <li key={item.id} className="relative pl-8">
                    <div
                      className={cn(
                        'absolute left-0 top-1 w-[22px] h-[22px] rounded-full border-4 flex items-center justify-center',
                        item.isOverdue
                          ? 'bg-white border-fire-500'
                          : 'bg-white border-safety-500'
                      )}
                    >
                      <div
                        className={cn(
                          'w-2 h-2 rounded-full',
                          item.isOverdue ? 'bg-fire-500' : 'bg-safety-500'
                        )}
                      />
                    </div>
                    <div
                      className={cn(
                        'rounded-lg p-3 border',
                        item.isOverdue
                          ? 'bg-fire-50 border-fire-200'
                          : 'bg-slate-50 border-slate-100'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={cn(
                            'font-medium text-sm',
                            item.isOverdue ? 'text-fire-700' : 'text-slate-800'
                          )}
                        >
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Calendar
                          className={cn(
                            'w-3.5 h-3.5',
                            item.isOverdue ? 'text-fire-500' : 'text-slate-400'
                          )}
                        />
                        <span
                          className={cn(
                            item.isOverdue ? 'text-fire-600' : 'text-slate-500'
                          )}
                        >
                          {formatDate(item.nextCheckDate)}
                        </span>
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded-full font-medium',
                            item.isOverdue
                              ? 'bg-fire-100 text-fire-700'
                              : item.daysLeft === 0
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-safety-100 text-safety-700'
                          )}
                        >
                          {item.isOverdue
                            ? `超期 ${Math.abs(item.daysLeft)} 天`
                            : item.daysLeft === 0
                            ? '今天'
                            : `${item.daysLeft} 天后`}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        <div
          className="card-base p-5 md:p-6 animate-fade-in-up"
          style={{ animationDelay: '560ms' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-safety-500" />
              最近演练
            </h3>
            <span className="text-sm text-slate-500">
              共 {inspectionRecords.length} 次检查
            </span>
          </div>

          {recentDrills.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>暂无演练记录</p>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {recentDrills.map((drill) => {
                const evalConfig = evaluationMap[drill.evaluation] || {
                  text: drill.evaluation,
                  className: 'text-slate-600 bg-slate-100',
                };
                return (
                  <li
                    key={drill.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-safety-200 hover:bg-safety-50/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-700 font-medium">
                          {formatDate(drill.drillDate)}
                        </span>
                      </div>
                      <span
                        className={cn(
                          'badge-base shrink-0',
                          evalConfig.className
                        )}
                      >
                        {evalConfig.text}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{drill.participants}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>耗时 {drill.durationMin} 分钟</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div
          className="lg:col-span-2 card-base p-5 md:p-6 animate-fade-in-up"
          style={{ animationDelay: '640ms' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Target className="w-5 h-5 text-fire-500" />
              器材状态分布
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#43A047]" />
                正常 {stats.normal}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#FB8C00]" />
                临期 {stats.warning}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#E53935]" />
                过期 {stats.expired}
              </span>
            </div>
          </div>

          {stats.total === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-slate-400">
              暂无器材数据
            </div>
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                  >
                    {pieData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                        strokeWidth={0}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value} 件`,
                      name,
                    ]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value: string) => (
                      <span className="text-sm text-slate-600">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
