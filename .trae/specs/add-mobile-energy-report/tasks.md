# Tasks

- [x] Task 1: 创建移动端用能报表页面组件 MobileEnergyReport.tsx
  - [x] SubTask 1.1: 实现页面顶部紧凑筛选区（节点属性下拉、日期类型切换、日期选择、查询按钮）
  - [x] SubTask 1.2: 实现能源消耗总览横向滚动卡片（电、水、压缩空气、天然气、CO₂），点击可切换能源类型
  - [x] SubTask 1.3: 实现节点数据卡片列表，每张卡片显示节点名称、属性标签、选中能源类型的起始/结束/消耗量
  - [x] SubTask 1.4: 实现空数据状态提示和导出按钮
  - [x] SubTask 1.5: 复用桌面端 reportData 数据和筛选逻辑

- [x] Task 2: 注册路由与菜单
  - [x] SubTask 2.1: 在 App.tsx 中添加 `/report/mobile-energy` 路由
  - [x] SubTask 2.2: 在 menuData.ts 的报表管理子菜单中添加「移动端报表」菜单项
  - [x] SubTask 2.3: 在桌面端 EnergyReport.tsx 页面添加「移动端预览」入口按钮

# Task Dependencies
- Task 2 依赖 Task 1（组件先创建再注册路由）
