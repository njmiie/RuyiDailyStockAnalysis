# 品牌视觉资产（dsa_vi）

项目品牌：**如意金股 / RuyiDailyStockAnalysis**，作者：**宁佳萌**。

## 设计理念「如意金线」

单一金色圆角块（专业、简洁、在 16px 仍具辨识度）内融合三大要素：

- **如意云头**（顶部白色云纹）→ 如意 / 吉祥
- **上升 K 线**（白色粗描边折线，带波动后突破）→ 金融走势 / 选股
- **AI 量化节点**（起点白色菱形）→ 智能量化

配色：金色渐变 `#F8DA7A → #E4B53C → #A9781B`；标记为纯白，深浅背景均清晰。

## 资产清单

| 文件 | 说明 | 用途 |
|------|------|------|
| `icon.svg` | 主标记（512×512，透明背景金块+白色标记） | 应用图标 / favicon 源 |
| `logo-light.svg` | 横向：图标 + 中文名 + 英文名（深字，浅底） | 浅色主题品牌区 |
| `logo-dark.svg` | 横向：图标 + 中文名 + 英文名（浅字，深底） | 深色主题品牌区 |
| `favicon.ico` | 多尺寸图标（16/32/48/64/128/256） | 浏览器标签页 |
| `icon-16/32/48/64/128/180/256/512.png` | 精确尺寸 PNG（透明） | 各平台/系统要求 |
| `logo-light-512.png` / `logo-dark-512.png` | 横向 logo PNG | 文档/分享图 |

## 生成方式

1. **SVG → PNG**：使用 Playwright（Chrome）以 `omitBackground` 按目标尺寸精确渲染。
2. **PNG → ICO**：使用 Pillow 组装多分辨率 `favicon.ico`。

```bash
# 渲染 PNG（需 playwright-core + Chrome）
node render_png.js
# 组装 ICO 并校验尺寸
python make_ico.py
```

## Web 副本

前端运行期资源位于 `apps/dsa-web/public/brand/`：

- `icon.svg` / `logo-light.svg` / `logo-dark.svg` / `favicon.svg` / `favicon.ico`
- `icon-16..512.png`

`index.html` 引用 `/brand/favicon.svg` 与 `/brand/favicon.ico`；`BrandMark.tsx` 组件按 `variant`（`icon` / `horizontal`）与主题自动切换 `logo-light` / `logo-dark`，接入 `SidebarNav.tsx` 与 `LoginPage.tsx`。

## 边界

品牌名、作者、业务逻辑、接口、数据库、依赖与密钥均保持不变；本目录旧资产（`lightlogo.*` / `darklogo.*` / `banner.*` / `*.psd` / `*.ai`）为历史资源，保留不删。
