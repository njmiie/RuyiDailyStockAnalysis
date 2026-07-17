# Tushare 在本项目的应用

> 整理日期：2026-07-17  
> 适用项目：RuyiDailyStockAnalysis（如意每日股票分析）  
> 关联文档：[Tushare 接口文档.md](./Tushare接口文档.md)

---

## 一、项目如何接入 Tushare

本项目通过环境变量 **`TUSHARE_TOKEN`** 接入 Tushare，配置位于项目根目录的 `.env` 文件：

```ini
# .env
TUSHARE_TOKEN=你的_TUSHARE_TOKEN
```

- 该 Token 来自 Tushare 个人中心 → 「账号与 TOKEN」。
- 项目启动时，配置加载模块检测到 `TUSHARE_TOKEN` 非空，会**自动将 Tushare 注入为实时行情数据源的最高优先级**，无需手动修改 `SNAPSHOT_SOURCE_PRIORITY` / `REALTIME_SOURCE_PRIORITY`。
- 封装实现位于 **`data_provider/tushare_fetcher.py`**（类 `TushareFetcher` 及内部 HTTP 客户端 `_TushareHttpClient`）。

> 配置细节与验证过程见课程任务记录（Tushare 配置与验证报告）。

---

## 二、数据源优先级架构

项目内置 **7 个数据源**，统一由 `data_provider/base.py` 管理并按优先级调度。Tushare 因数据质量高、覆盖全，被设为**最高优先级（P-1）**：

| 优先级 | 数据源类 | 说明 |
|--------|----------|------|
| **P-1（最高）** | `TushareFetcher` | Tushare Pro（需 Token，本项目首选） |
| P0 | `EfinanceFetcher` | efinance 实时行情 |
| P0 | `TencentFetcher` | 腾讯财经行情 |
| P1 | `AkshareFetcher` | AkShare 行情 |
| P2 | `PytdxFetcher` | Pytdx 行情 |
| P3 | `BaostockFetcher` | Baostock 行情 |
| P4 | `YfinanceFetcher` | Yahoo Finance（境外） |

**回退机制**：当一个数据源调用失败（网络/积分/限频），调度器自动尝试下一个优先级的数据源，保证分析链路不中断。

---

## 三、TushareFetcher 封装能力

`TushareFetcher` 在原生 `tushare` SDK 之上做了工程化封装，对外提供高层方法。其底层主要调用以下 Tushare 接口：

| 高层方法 | 底层 Tushare 接口 | 作用 |
|----------|-------------------|------|
| `get_stock_list()` | `stock_basic` | 获取全市场股票列表（代码/名称） |
| `_fetch_raw_data()` | `daily` | 拉取个股日线行情（开高低收/量额） |
| `get_realtime_quote()` | 实时行情接口 | 获取个股实时行情（价格/涨跌/量比） |
| `get_main_indices()` | `index_basic` / `index_daily` | 获取主要指数行情 |
| `get_market_stats()` | 指数聚合 | 计算大盘涨跌家数、宽度等统计 |
| `get_sector_rankings()` | 板块/行业数据 | 板块涨跌排名 |
| `get_chip_distribution()` | `daily` + 成交量 | 估算筹码分布（CYQ） |
| `get_stock_name()` | `stock_basic` | 由代码反查股票名称 |

**内置工程能力**（来自 `tushare_fetcher.py` 源码）：
- **限流**：`rate_limit_per_minute=80`，避免触发 Tushare 频率限制。
- **重试与容错**：网络/接口异常时抛出，由 `base.py` 调度器切换到备用源。
- **代码转换**：自动在 `000001` 与 `000001.SZ`、`600519` 与 `600519.SH` 间转换，兼容内部统一代码格式。
- **交易日判断**：内置 `_get_trade_dates()` / `_pick_trade_date()`，基于交易日历选取有效交易日。
- **优先级自定**：`_determine_priority()` 在有 Token 时返回 **-1（最高）**。

---

## 四、运行验证证据（服务端真实拉取）

服务启动与一次真实行情请求时，日志明确记录 Tushare 被启用并成功拉取：

```
✅ 检测到 TUSHARE_TOKEN 且 API 初始化成功，Tushare 数据源优先级提升为最高 (Priority -1)
已初始化 7 个数据源（按优先级）: TushareFetcher(P-1), EfinanceFetcher(P0), TencentFetcher(P0),
                                   AkshareFetcher(P1), PytdxFetcher(P2), BaostockFetcher(P3), YfinanceFetcher(P4)
[数据源尝试 1/7] [TushareFetcher] 获取 000001...
[TushareFetcher] 000001 获取成功: 范围=2026-05-18 ~ 2026-07-17, rows=43, elapsed=0.07s
[数据源完成] 000001 使用 [TushareFetcher] 获取成功
[实时行情] 000001 成功获取 (来源: tushare)
```

> 印证：项目运行时**确实通过 Tushare 拉到了真实行情**，且作为最高优先级一次命中，无需回退。

---

## 五、积分机制对本项目的影响

Tushare 为**积分制**（详见《Tushare 接口文档.md》）。

- 本项目高频使用的 **`daily`（日线）与 `stock_basic`（股票列表）属 120 基础积分**，新注册账号即可调用。
- 部分高级接口（`adj_factor` 复权因子、`moneyflow` 资金流向、`fina_indicator` 财务指标、`trade_cal` 交易日历等需 2000+ 积分）若当前账号积分不足，`TushareFetcher` 对应方法会捕获异常并**自动回退**到其他数据源，不影响整体运行。
- **建议**：在 Tushare 个人中心完成任务攒够积分后，Tushare 的高质量、全口径数据将更充分地发挥作用（如复权、资金流向、财务因子），提升选股分析准确度。

---

## 六、相关文件索引

| 文件 | 说明 |
|------|------|
| `data_provider/tushare_fetcher.py` | Tushare 封装实现（核心） |
| `data_provider/base.py` | 数据源管理与优先级调度 |
| `.env` / `.env.example` | `TUSHARE_TOKEN` 配置 |
| `docs/数据源/Tushare接口文档.md` | Tushare 接口参考 |
| `examples/北科大2026/06_tushare的综合应用.py` | 综合应用示例（真实可执行） |
