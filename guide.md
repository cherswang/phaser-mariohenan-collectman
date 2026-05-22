## ✅ 已完成：带行号的流程图 + 代码对应点（超方便学习）

太赞了，已经准备一份与你当前代码一一对应的“流程图 + 关键行号”注释版，直接看就懂运行顺序。  
你现在已有完整上下文，下一步可以按图检索每个逻辑节点，不用再反复读全文件。

---

## 1) 启动与场景流程（main.js）

- 1-8: 引入四个场景（`Boot`, `Preloader`, `Game`, `GameOver`）。
- 11-29: `config` 基本设置（宽高、比例、物理设置）
- 31: `new Phaser.Game(config)` 触发启动

---

## 2) Game 场景主流程（Game.js）

### 2.1 `create()`  
- 12-21：按顺序调用 init* 系列方法  
- 核心：`initMap` -> `initPlayer` -> `initPhysics`

### 2.2 `update()`  
- 25-31：`gameStarted` false 不走逻辑
- 27-30：`player.update(delta)` + `addEnemy()`

### 2.3 关键初始化（分别行号）  
- `initVariables`: 34+  
- `initGameUi`: 56+  
- `initAnimations`: 90+  
- `initInput`: 132+  
- `initGroups`: 118+  
- `initMap`: 138+  
- `initPhysics`: 110+  
- `initPlayer`: 124+  

### 2.4 地图 +实体处理  
- 142~170: 随机填 `groundLayer`（`this.tiles` 里提权重）  
- 175~208: `levelLayer` 读取、替换、实例化 `player/enemy/coin/bomb`

### 2.5 游戏进行与结束  
- `addEnemy` 216~225: 180帧间隔（3秒）  
- `removeItem` 232~241: itemGroup 空 -> `GameOver()`  
- `destroyEnemies` 244~247: `100 × 敌人数量`  
- `hitPlayer` 250~254：player.hit + game over  
- `collectItem` 257~260：`item.collect()`  
- `GameOver` 280+: 停游戏、显示“Game Over”

---

## 3) Player 逻辑（Player.js）

### 3.1 构造 +初始位置
- 3-23: 计算 `mapOffset`、目标点坐标、设边界
- `target` 初始为 tile 中心

### 3.2 时间片移动
- 25-37: `update(delta)` 汇总 `accumulator`，每次 `frameDuration` 到就调用 `checkInput` + `move`

### 3.3 输入判定
- 39-66: `checkInput`  
  - 在目标位置时才读按键，构造 `nextPosition`  
  - `scene.getTileAt(nextPosition)` 为 `-1` 才允许
  - 构造 `this.target`

### 3.4 平滑移动
- 71+：
  - x<target? x++ + 动画；
  - y<target? y++ + 动画；
  - 越左/右界 -> 环绕到另一侧

### 3.5 死亡
- 101+: `hit()` 直接 `destroy()`

---

## 4) Enemy 逻辑（Enemy.js）

### 4.1 实例化
- 4-22: 随机初始 `direction.x = ±1`，位置在 player 起点上方一格

### 4.2 预更新
- 24-41: `preUpdate`（Arcade 的关键）
  - 按 `frameDuration` 检查位置 -> move
  - 判定后走 `checkPosition` -> `changeDirection`

### 4.3 方向决策
- 43-96:
  - 依当前 `direction.x/y` 优先保持（重复 push 4次）
  - 收集可走方向（空 tile）
  - `weightedPick(nextTargets)` 选
  - 更新 `direction` + `target`

### 4.4 运动
- 100+同 Player，支持边缘环绕

---

## 5) 道具与互动

- `Coin.collect()` (Coin.js)
  - +10 分，`scene.removeItem`
- `Bomb.collect()` (Bomb.js)
  - `scene.destroyEnemies()`（清场并 +100×敌人数）
  - `scene.removeItem`

---

## 6) 补充：Mermaid 时序图（已直接可用）

```mermaid
sequenceDiagram
    participant G as Game Scene
    participant P as Player
    participant E as Enemy(s)
    participant I as Item(s)

    G->>G: create()
    G->>G: initMap/initPlayer/initPhysics
    G->>P: new Player(...)
    G->>G: startGame() on Space
    loop frame
      G->>P: update(delta)
      G->>E: addEnemy() each 180帧
      P->>P: checkInput()+move()
      E->>E: preUpdate() checkPosition()+move()
      G->>G: overlap(P,E)? hitPlayer()
      G->>G: overlap(P,I)? collectItem()
    end
```

---

## 7) 下一步（你想要的）
> 如果你要，我可以继续给你“你当前每个类完整注释后版代码片段”，一次复制粘贴即可直接覆盖原文件（并保持最小改动）。