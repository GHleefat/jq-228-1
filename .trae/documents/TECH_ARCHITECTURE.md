## 1. 架构设计

```mermaid
graph TD
    subgraph "Frontend (Vue 3 + Vite)"
        A["App.vue (主页容器)"]
        B["SelectorInput.vue (选择器输入组件)"]
        C["BattleArena.vue (对决动画组件)"]
        D["ConflictSimulator.vue (冲突模拟器组件)"]
        E["specificity.ts (特异性计算工具)"]
        F["style.css (全局样式 + Tailwind)"]
    end
    A --> B
    A --> C
    A --> D
    B --> E
    C --> E
    D --> E
```

## 2. 技术描述
- **前端**: Vue 3 + TypeScript + Vite 5 + Tailwind CSS 3
- **初始化工具**: vite-init
- **后端**: 无（纯前端项目）
- **数据库**: 无
- **动画**: CSS Transitions + Keyframes + SVG 动画

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 主页：包含选择器对决和冲突模拟器 |

## 4. 核心数据模型与类型

```typescript
// 特异性计算结果
interface SpecificityResult {
  a: number      // ID 选择器数量
  b: number      // 类、属性、伪类选择器数量
  c: number      // 元素、伪元素选择器数量
  total: number  // a * 10000 + b * 100 + c
  selector: string
  breakdown: {
    ids: string[]
    classes: string[]
    attributes: string[]
    pseudoClasses: string[]
    elements: string[]
    pseudoElements: string[]
  }
}

// 对决结果
interface BattleResult {
  winner: 'A' | 'B' | 'tie' | null
  scoreA: SpecificityResult
  scoreB: SpecificityResult
}

// 冲突规则
interface ConflictRule {
  id: string
  selector: string
  declarations: string  // e.g. "color: red; font-size: 16px"
  order: number
}

// 模拟器结果
interface SimulationResult {
  winningProperty: Record<string, { ruleId: string; value: string }>
  rankedRules: (ConflictRule & { specificity: SpecificityResult })[]
}
```

## 5. 项目目录结构

```
src/
├── components/
│   ├── SelectorInput.vue      # 单个选择器输入 + 分数展示
│   ├── BattleArena.vue        # 天平对决动画区
│   └── ConflictSimulator.vue  # 样式冲突模拟器
├── utils/
│   └── specificity.ts         # 正则解析特异性计算
├── App.vue                    # 主应用
├── main.ts                    # 入口
└── style.css                  # 全局样式 + 动画定义
```

## 6. 特异性计算算法（正则解析）

```
1. 移除字符串内所有注释 /* ... */
2. 提取 ID 选择器: 匹配 #\w+ (不计入属性选择器内部)
3. 提取类选择器: 匹配 \.\w+
4. 提取属性选择器: 匹配 \[.*?\]
5. 提取伪类: 匹配 :\w+(?::\w+)? 但排除 :: 伪元素
6. 提取伪元素: 匹配 ::\w+ 或特殊伪元素 (:first-line, :first-letter, :before, :after)
7. 提取元素选择器: 匹配不在上述内部的 [a-zA-Z][\w-]* 以及通配符 * 不计分
8. 计数统计 → (a, b, c)
   - a = ID 数量
   - b = 类 + 属性 + 伪类 数量
   - c = 元素 + 伪元素 数量
9. 总分 = a * 10000 + b * 100 + c
```
