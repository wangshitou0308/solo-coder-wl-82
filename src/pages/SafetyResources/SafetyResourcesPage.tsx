import {
  ShieldAlert,
  Flame,
  Phone,
  MapPin,
  FileText,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  PhoneCall
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { cn } from '@/lib/utils';

const fireSteps = [
  '发现火情',
  '大声呼喊',
  '拨打119',
  '尝试扑灭初起火灾',
  '无法控制立即撤离'
];

const evacuatePrinciples = [
  '低姿前进',
  '捂住口鼻',
  '不乘电梯',
  '不贪财物',
  '沿墙摸索'
];

const gasSteps = [
  { step: 1, title: '发现燃气泄漏，立即打开门窗通风', icon: '🪟' },
  { step: 2, title: '严禁开关电器和使用明火', icon: '⚡' },
  { step: 3, title: '关闭燃气总阀（厨房橱柜下方）', icon: '🔧' },
  { step: 4, title: '到室外安全地带拨打燃气公司电话', icon: '📞' },
  { step: 5, title: '等待专业人员检测确认安全后方可回屋', icon: '✅' }
];

const emergencyContacts = [
  { label: '火警', number: '119', color: 'text-fire-600 bg-fire-50', icon: Flame },
  { label: '急救', number: '120', color: 'text-red-600 bg-red-50', icon: PhoneCall },
  { label: '燃气公司', number: '962777', color: 'text-orange-600 bg-orange-50', icon: ShieldAlert },
  { label: '物业电话', number: '(请填写)', color: 'text-blue-600 bg-blue-50', icon: Phone },
  { label: '社区民警', number: '(请填写)', color: 'text-purple-600 bg-purple-50', icon: Phone }
];

const assemblyPoints = [
  { label: '主集合点', value: '小区中心广场', icon: MapPin },
  { label: '备用集合点', value: '楼栋前方空地', icon: MapPin }
];

const assemblyRequirements = ['清点人数', '确认全员安全', '等待救援'];

export default function SafetyResourcesPage() {
  return (
    <div className="min-h-full">
      <PageHeader
        title="安全资源"
        description="家庭应急安全知识、紧急联系方式与集合点信息"
      />

      <div className="space-y-5">
        <div className="card-base p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-fire-50 flex items-center justify-center">
              <Flame className="w-5 h-5 text-fire-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">家庭火灾应急卡</h2>
              <p className="text-xs text-slate-400 mt-0.5">火灾发生时的标准应急流程</p>
            </div>
          </div>

          <div className="mb-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-fire-500" />
              <span className="text-sm font-semibold text-slate-700">火灾发生时</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {fireSteps.map((step, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-fire-50 text-sm font-medium text-fire-700">
                    <span className="w-5 h-5 rounded-full bg-fire-600 text-white text-xs flex items-center justify-center font-bold">
                      {index + 1}
                    </span>
                    {step}
                  </span>
                  {index < fireSteps.length - 1 && (
                    <span className="text-slate-300 text-lg">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-safety-600" />
              <span className="text-sm font-semibold text-slate-700">撤离原则</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {evacuatePrinciples.map((principle, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-safety-50 text-sm font-medium text-safety-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {principle}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-500">汇合点</span>
            </div>
            <p className="text-sm text-slate-700 font-medium pl-6">小区广场 / 楼栋前方空地</p>
          </div>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">燃气关闭步骤</h2>
              <p className="text-xs text-slate-400 mt-0.5">发现燃气泄漏时的正确操作顺序</p>
            </div>
          </div>

          <div className="space-y-3">
            {gasSteps.map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-3 p-3 rounded-lg bg-orange-50/50 border border-orange-100"
              >
                <div className="w-8 h-8 rounded-full bg-orange-600 text-white text-sm font-bold flex items-center justify-center shrink-0">
                  {item.step}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-base">{item.icon}</span>
                  <span className="text-sm text-slate-700 leading-relaxed">{item.title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center">
              <Phone className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">紧急联系电话</h2>
              <p className="text-xs text-slate-400 mt-0.5">请牢记以下紧急联系方式</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {emergencyContacts.map((contact) => {
              const ContactIcon = contact.icon;
              return (
                <div
                  key={contact.label}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-100 bg-white hover:shadow-card-hover transition-all"
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', contact.color)}>
                    <ContactIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">{contact.label}</p>
                    <p className={cn(
                      'text-lg font-bold',
                      contact.number === '(请填写)' ? 'text-slate-300' : 'text-slate-800'
                    )}>
                      {contact.number}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">集合点说明</h2>
              <p className="text-xs text-slate-400 mt-0.5">紧急撤离后的集合地点与要求</p>
            </div>
          </div>

          <div className="space-y-3 mb-5">
            {assemblyPoints.map((point) => {
              const PointIcon = point.icon;
              return (
                <div
                  key={point.label}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-50/50 border border-blue-100"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                    <PointIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-500 font-medium">{point.label}</p>
                    <p className="text-sm text-slate-800 font-semibold">{point.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-500">集合要求</span>
            </div>
            <div className="flex flex-wrap gap-2 pl-6">
              {assemblyRequirements.map((req, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-100 text-sm font-medium text-slate-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-safety-500" />
                  {req}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
