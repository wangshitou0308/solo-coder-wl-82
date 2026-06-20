## 1. 架构设计

```mermaid
graph TD
    A["React 前端应用 (SPA)"] --> B["状态管理层 (Zustand)"]
    B --> C["数据持久化 (LocalStorage)"]
    A --> D["UI 组件层"]
    D --> D1["数据看板 Dashboard"]
    D --> D2["器材管理 Equipment"]
    D --> D3["检查任务 Inspection"]
    D --> D4["逃生路线 EscapeRoute"]
    D --> D5["燃气安全 GasSafety"]
    A --> E["工具函数层 (Utils)"]
    E --> E1["日期计算"]
    E --> E2["状态判断"]
    E --> E3["统计计算"]
    A --> F["样式层 (TailwindCSS)"]
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3 + PostCSS
- **状态管理**：Zustand@4（轻量级，支持中间件持久化）
- **路由管理**：React Router@6
- **图标库**：Lucide React
- **图表库**：Recharts（用于数据看板统计图表）
- **日期处理**：date-fns（轻量级日期工具库）
- **数据存储**：LocalStorage（纯前端方案，无后端）
- **初始化工具**：npm create vite@latest

## 3. 路由定义

| 路由路径 | 页面组件 | 用途说明 |
|----------|----------|----------|
| `/` | DashboardPage | 数据看板首页，展示安全概览 |
| `/equipment` | EquipmentPage | 消防器材管理列表与录入 |
| `/inspection` | InspectionPage | 检查任务待办与历史记录 |
| `/escape` | EscapeRoutePage | 逃生路线规划与演练记录 |
| `/gas` | GasSafetyPage | 燃气管道配置与检测记录 |

## 4. 数据模型

### 4.1 ER 图

```mermaid
erDiagram
    EQUIPMENT ||--o{ INSPECTION_RECORD : "接受检查"
    EQUIPMENT {
        string id PK "器材ID"
        string name "器材名称"
        string type "器材类型"
        string model "型号规格"
        string location "放置位置"
        date purchaseDate "购买日期"
        date expireDate "有效期限"
        number checkCycleDays "检查周期(天)"
        date lastCheckDate "上次检查日期"
        string status "状态:正常/临期/过期"
        string notes "备注"
        date createdAt "创建时间"
    }
    INSPECTION_RECORD {
        string id PK "记录ID"
        string equipmentId FK "器材ID"
        date checkDate "检查日期"
        string result "检查结果:正常/需维护/已更换"
        string notes "检查备注"
        date createdAt "创建时间"
    }
    ESCAPE_ROOM {
        string id PK "房间ID"
        string name "房间名称"
        number floor "楼层"
        string description "逃生说明"
        number posX "平面图X坐标"
        number posY "平面图Y坐标"
        number width "平面图宽度"
        number height "平面图高度"
    }
    ESCAPE_POINT {
        string id PK "标记点ID"
        string type "类型:出口/集合点/危险源"
        string label "标签说明"
        number posX "X坐标"
        number posY "Y坐标"
    }
    DRILL_RECORD {
        string id PK "记录ID"
        date drillDate "演练日期"
        string participants "参与人员"
        number durationMin "耗时(分钟)"
        string evaluation "评估结果"
        string notes "备注"
    }
    GAS_VALVE {
        string id PK "阀门ID"
        string name "阀门名称"
        string location "位置描述"
        string pipeRoute "管道走向"
        date lastInspection "上次检测日期"
        number cycleDays "检测周期(天)"
        string status "状态:正常/待检测/需维修"
        string notes "备注"
    }
    GAS_INSPECTION {
        string id PK "检测ID"
        string valveId FK "阀门ID"
        date inspectDate "检测日期"
        string result "检测结果"
        string inspector "检测人员"
        string notes "备注"
    }
```

### 4.2 TypeScript 类型定义

```typescript
// 器材类型枚举
type EquipmentType = 'fire_extinguisher' | 'smoke_alarm' | 'gas_alarm' | 'escape_rope' | 'fire_blanket' | 'other';
type EquipmentStatus = 'normal' | 'warning' | 'expired';
type CheckResult = 'pass' | 'maintenance' | 'replaced';

// 消防器材
interface Equipment {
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

// 检查记录
interface InspectionRecord {
  id: string;
  equipmentId: string;
  checkDate: string;
  result: CheckResult;
  notes: string;
  createdAt: string;
}

// 逃生房间
interface EscapeRoom {
  id: string;
  name: string;
  floor: number;
  description: string;
  posX: number;
  posY: number;
  width: number;
  height: number;
}

// 逃生标记点
interface EscapePoint {
  id: string;
  type: 'exit' | 'assembly' | 'hazard';
  label: string;
  posX: number;
  posY: number;
}

// 演练记录
interface DrillRecord {
  id: string;
  drillDate: string;
  participants: string;
  durationMin: number;
  evaluation: 'excellent' | 'good' | 'fair' | 'poor';
  notes: string;
}

// 燃气阀门
interface GasValve {
  id: string;
  name: string;
  location: string;
  pipeRoute: string;
  lastInspection: string;
  cycleDays: number;
  status: 'normal' | 'pending' | 'repair';
  notes: string;
}

// 燃气检测记录
interface GasInspection {
  id: string;
  valveId: string;
  inspectDate: string;
  result: string;
  inspector: string;
  notes: string;
}
```

## 5. 目录结构

```
src/
├── assets/              # 静态资源
├── components/          # 公共组件
│   ├── Layout/          # 布局组件(导航栏、侧边栏)
│   ├── Card/            # 通用卡片
│   ├── StatCard/        # 统计卡片
│   ├── StatusBadge/     # 状态徽章
│   └── Modal/           # 模态框/抽屉
├── pages/               # 页面组件
│   ├── Dashboard/       # 数据看板
│   ├── Equipment/       # 器材管理
│   ├── Inspection/      # 检查任务
│   ├── EscapeRoute/     # 逃生路线
│   └── GasSafety/       # 燃气安全
├── store/               # Zustand 状态管理
│   ├── equipmentStore.ts
│   ├── inspectionStore.ts
│   ├── escapeStore.ts
│   └── gasStore.ts
├── types/               # TypeScript 类型定义
│   └── index.ts
├── utils/               # 工具函数
│   ├── dateUtils.ts
│   ├── statusUtils.ts
│   └── statsUtils.ts
├── data/                # Mock 初始数据
│   └── mockData.ts
├── App.tsx              # 根组件
├── main.tsx             # 入口文件
└── index.css            # 全局样式
```
