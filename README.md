# 🎂 叠蛋糕大作战

儿童生日派对经典叠蛋糕游戏的网页版本。点击释放蛋糕胚方块，堆得越高分数越高，歪斜过度即倒塌结束。

## ✨ 游戏特性

- **物理引擎**: 使用 Matter.js 实现真实的物理碰撞和堆叠效果
- **画面渲染**: 使用 PixiJS 绘制精美的游戏场景
- **6个精心设计的关卡**: 从固定抹刀平台到摆动托盘+多重障碍，难度逐级加码
- **三星评价系统**: 根据高度、块数、用时三个维度评分
- **辅助线功能**: 按住屏幕可预览落点辅助线，帮助精准投放
- **响应式设计**: 支持桌面和移动设备

## 🚀 快速开始

### 开发模式

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 `http://localhost:5173` 即可开始游戏。

### 生产构建

```bash
# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

### Docker 部署

```bash
# 使用 docker-compose 启动
docker-compose up -d

# 或使用 docker 命令构建和运行
docker build -t cake-stack-game .
docker run -p 8080:80 cake-stack-game
```

访问 `http://localhost:8080` 即可访问游戏。

## 🎮 游戏玩法

1. **选择关卡**: 从主菜单选择关卡或点击"开始游戏"从第一关开始
2. **投放蛋糕**: 按住屏幕/鼠标，移动到目标位置后释放
3. **预览辅助线**: 按住时会显示虚线辅助线，帮助你预判落点
4. **堆叠蛋糕**: 将蛋糕块尽可能整齐地堆叠在一起
5. **获得高分**: 堆得越高、用的块数越多、用时越短，评分越高
6. **注意平衡**: 如果蛋糕歪斜过度或掉出屏幕，游戏结束

## 📁 项目结构

```
├── src/
│   ├── data/
│   │   └── levels.json          # 关卡配置数据
│   ├── game/
│   │   ├── Game.js              # 游戏主控制器
│   │   ├── PhysicsEngine.js     # Matter.js 物理引擎封装
│   │   └── Renderer.js          # PixiJS 渲染器
│   ├── ui/
│   │   └── UIManager.js         # UI 管理器
│   ├── main.js                  # 应用入口
│   └── index.html               # HTML 模板
├── Dockerfile                   # Docker 镜像配置
├── docker-compose.yml           # Docker Compose 配置
├── nginx.conf                   # Nginx 配置
├── vite.config.js               # Vite 配置
└── package.json                 # 项目依赖
```

## 🎯 关卡 JSON 字段说明

关卡配置文件位于 `src/data/levels.json`，每个关卡包含以下字段：

### 顶级字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `number` | 关卡唯一标识 |
| `name` | `string` | 关卡名称 |
| `description` | `string` | 关卡描述 |
| `platform` | `object` | 平台配置 |
| `cake` | `object` | 蛋糕块配置 |
| `obstacles` | `array` | 障碍物配置数组 |
| `scoring` | `object` | 评分配置 |
| `topple` | `object` | 倒塌判定配置 |
| `gravity` | `number` | 重力倍数 |

### platform (平台配置)

| 字段 | 类型 | 说明 | 示例值 |
|------|------|------|--------|
| `type` | `string` | 平台类型: `spatula`(抹刀) 或 `tray`(托盘) | `"spatula"` |
| `width` | `number` | 平台宽度 (像素) | `200` |
| `height` | `number` | 平台高度 (像素) | `20` |
| `x` | `number` | 平台初始X轴偏移 | `0` |
| `moveType` | `string` | 运动类型: `static`/`horizontal`/`vertical`/`swing` | `"horizontal"` |
| `moveSpeed` | `number` | 运动速度系数 | `1.5` |
| `moveRange` | `number` | 运动范围 (像素) | `100` |

### cake (蛋糕块配置)

| 字段 | 类型 | 说明 | 示例值 |
|------|------|------|--------|
| `width` | `number` | 蛋糕块宽度 (像素) | `80` |
| `height` | `number` | 蛋糕块高度 (像素) | `40` |
| `spawnX` | `number` | 生成位置X轴偏移 | `0` |
| `spawnY` | `number` | 生成位置Y轴偏移 | `-300` |
| `colors` | `array` | 蛋糕颜色数组 (循环使用) | `["#FF6B9D", "#FF8E8E", ...]` |

### obstacles (障碍物配置)

每个障碍物对象包含:

| 字段 | 类型 | 说明 | 示例值 |
|------|------|------|--------|
| `type` | `string` | 障碍物类型: `spatula` | `"spatula"` |
| `width` | `number` | 障碍物宽度 (像素) | `80` |
| `height` | `number` | 障碍物高度 (像素) | `15` |
| `x` | `number` | X轴偏移量 | `-80` |
| `y` | `number` | Y轴偏移量 (相对地面) | `-150` |
| `moveType` | `string` | 运动类型 | `"vertical"` |
| `moveSpeed` | `number` | 运动速度系数 | `1` |
| `moveRange` | `number` | 运动范围 (像素) | `60` |

### scoring (评分配置)

| 字段 | 类型 | 说明 | 示例值 |
|------|------|------|--------|
| `stars.height` | `array` | 高度三星阈值 [1星, 2星, 3星] (像素) | `[300, 500, 700]` |
| `stars.pieces` | `array` | 块数三星阈值 [1星, 2星, 3星] | `[5, 8, 12]` |
| `stars.time` | `array` | 用时三星阈值 [1星, 2星, 3星] (秒) | `[60, 45, 30]` |

**评分规则**:
- 1星阈值: 达到该值获得1星
- 2星阈值: 达到该值获得2星
- 3星阈值: 达到该值获得3星

总星数 = (高度星数 + 块数星数 + 用时星数) / 3，向下取整，最少1星。

### topple (倒塌判定配置)

| 字段 | 类型 | 说明 | 示例值 |
|------|------|------|--------|
| `angleThreshold` | `number` | 角度阈值 (弧度)，超过则判定为倒塌 | `0.5` |
| `checkDelay` | `number` | 检测延迟 (毫秒) | `1000` |

## 🚨 倒塌边界样例

### 样例 1: 角度倾斜倒塌

**关卡**: 第1关 - 初学烘焙

**配置参数**:
```json
{
  "topple": {
    "angleThreshold": 0.5,
    "checkDelay": 1000
  }
}
```

**触发场景**:
- 玩家在平台边缘投放第5块蛋糕
- 蛋糕块落在已堆叠蛋糕的左侧边缘
- 蛋糕块角度倾斜达到 0.6 弧度（约34.4度）
- 1秒后检测系统检测到倾斜角度超过阈值 0.5 弧度
- 同时蛋糕块的线速度超过 0.5 像素/毫秒
- 判定为倒塌，游戏结束

**边界条件**:
- 临界角度: 0.5 弧度
- 实际角度: 0.52 弧度 → 触发倒塌
- 实际角度: 0.48 弧度 → 不触发

---

### 样例 2: 掉落出界倒塌

**关卡**: 第4关 - 摇摆托盘

**配置参数**:
```json
{
  "platform": {
    "type": "tray",
    "width": 140,
    "moveType": "swing",
    "moveSpeed": 2,
    "moveRange": 120
  },
  "topple": {
    "angleThreshold": 0.4,
    "checkDelay": 1000
  }
}
```

**触发场景**:
- 托盘正以 2 的速度左右摆动，范围 120 像素
- 玩家预判失误，在托盘摆到最左侧时释放蛋糕
- 蛋糕下落过程中，托盘已摆回右侧
- 蛋糕错过托盘，直接掉落
- 蛋糕块的 Y 坐标超过屏幕底部 + 100 像素
- 立即判定为倒塌，游戏结束

**边界条件**:
- 掉落检测位置: 屏幕高度 + 100 像素
- 蛋糕位置 Y = 屏幕高度 + 101 → 触发倒塌
- 蛋糕位置 Y = 屏幕高度 + 99 → 继续检测角度

## 🛠️ 技术栈

- **Matter.js** - 2D 物理引擎
- **PixiJS** - 2D WebGL 渲染器
- **Vite** - 下一代前端构建工具
- **Docker** - 容器化部署
- **Nginx** - Web 服务器

## 📝 开发说明

### 添加新关卡

编辑 `src/data/levels.json`，在数组末尾添加新的关卡对象。确保每个字段都正确设置。

### 调整物理参数

在 `src/game/PhysicsEngine.js` 中可以调整:
- 摩擦系数 (friction)
- 弹性系数 (restitution)
- 密度 (density)
- 重力大小

### 自定义外观

在 `src/game/Renderer.js` 中可以修改:
- 背景颜色和图案
- 蛋糕块样式
- 平台外观
- 粒子效果

## 📄 License

MIT
