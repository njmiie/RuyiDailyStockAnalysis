# Tushare 接口文档

> 整理日期：2026-07-17  
> 适用项目：RuyiDailyStockAnalysis（如意每日股票分析）  
> 数据来源：Tushare Pro 官方文档（https://tushare.pro）及联网检索整理

---

## 一、Tushare 简介

Tushare 是一个免费、开源的金融数据接口库，覆盖**股票、基金、期货、指数、期权、宏观经济**等海量数据。其 Pro 版（Tushare Pro）提供结构化、高稳定的数据服务，支持 **Python SDK** 与 **HTTP RESTful** 两种调用方式。

- 官网：https://tushare.pro
- 数据调试工具：https://tushare.pro/webclient/
- 接口总览文档：https://tushare.pro/document/2

### 积分制度（重要）
Tushare 采用**积分制**：注册即送基础积分，不同接口的"积分门槛"不同。积分越高，可调用的接口越丰富、频率越高。

| 积分档位 | 可调用范围示例 |
|----------|----------------|
| 0 ~ 120（基础） | 日线 `daily`、周/月线、股票列表 `stock_basic`、部分基础数据 |
| 2000 起 | 交易日历 `trade_cal`、复权因子 `adj_factor`、财务三表、资金流向 `moneyflow`、龙虎榜 `top_list`、指数等 |
| 5000 以上 | 高频调取、分钟级行情等 |

> 攒积分方式：个人中心 → 任务中心（每日签到、实名认证、绑定微信/微博、完善资料、绑定 GitHub、邀请好友等）。

---

## 二、环境准备与调用方式

```bash
pip install tushare
```

```python
import tushare as ts

# 1) 设置 Token（也可通过环境变量 / 配置文件读取，本项目即如此）
ts.set_token("你的_TUSHARE_TOKEN")

# 2) 初始化 Pro 接口
pro = ts.pro_api()

# 3) 调用接口，返回 pandas.DataFrame
df = pro.daily(ts_code="000001.SZ", start_date="20260701", end_date="20260717")
print(df.head())
```

> 本项目在 `data_provider/tushare_fetcher.py` 中对 `pro_api()` 做了封装（含限流、重试、代码转换），更加健壮，详见《Tushare 在本项目的应用.md》。

---

## 三、常用接口一览（分类表）

| 大类 | 接口名 | 功能 | 积分门槛 |
|------|--------|------|----------|
| 基础数据 | `stock_basic` | 股票基础列表（代码/名称/行业/上市日期） | 120 |
| 基础数据 | `trade_cal` | 交易日历（各大交易所） | 2000 |
| 基础数据 | `stock_company` | 上市公司基本信息 | 2000 起 |
| 基础数据 | `new_share` | 新股上市列表 | 120 |
| 行情数据 | `daily` | 日线行情（开高低收/量额） | 120 |
| 行情数据 | `weekly` / `monthly` | 周线 / 月线 | 120 |
| 行情数据 | `pro_bar` | 通用行情（支持前/后复权） | 120 |
| 行情数据 | `daily_basic` | 每日指标（换手率、市盈率、市净率等） | 基础积分（部分字段更高） |
| 行情数据 | `adj_factor` | 复权因子 | 2000 起 |
| 财务数据 | `income` | 利润表 | 2000 起 |
| 财务数据 | `balancesheet` | 资产负债表 | 2000 起 |
| 财务数据 | `cashflow` | 现金流量表 | 2000 起 |
| 财务数据 | `fina_indicator` | 财务指标（EPS、ROE、ROA 等） | 2000 起 |
| 财务数据 | `dividend` | 分红送股 | 120 起 |
| 财务数据 | `express` / `forecast` | 业绩快报 / 业绩预告 | 2000 起 |
| 资金流向 | `moneyflow` | 个股资金流向（主力/散户净流入） | 2000 起 |
| 资金流向 | `moneyflow_hsgt` | 沪深港通资金流向 | 2000 起 |
| 龙虎榜 | `top_list` | 龙虎榜每日明细 | 2000 起 |
| 指数 | `index_basic` | 指数列表 | 2000 起 |
| 指数 | `index_daily` | 指数日线 | 基础积分 |

---

## 四、重点接口详解

### 1. `daily` — 日线行情（120 积分）
获取股票每日行情，是量化分析最基础的接口。

**输入参数**

| 参数 | 类型 | 必选 | 说明 |
|------|------|------|------|
| ts_code | str | 否* | 股票代码（如 `000001.SZ`），与 trade_date 二选一 |
| trade_date | str | 否* | 交易日期 `YYYYMMDD` |
| start_date | str | 否 | 开始日期 `YYYYMMDD` |
| end_date | str | 否 | 结束日期 `YYYYMMDD` |

**输出字段**：`ts_code, trade_date, open, high, low, close, pre_close, change, pct_chg, vol, amount`

**示例**
```python
df = pro.daily(ts_code="000001.SZ", start_date="20260710", end_date="20260716")
```

---

### 2. `stock_basic` — 股票列表（120 积分）
获取全部（或按交易所筛选）上市股票的基础信息。

**输入参数**

| 参数 | 类型 | 必选 | 说明 |
|------|------|------|------|
| exchange | str | 否 | 交易所（`SSE`/`SZSE`/`BSE`） |
| list_status | str | 否 | 上市状态（`L`上市 / `D`退市 / `P`暂停） |
| fields | str | 否 | 指定返回字段 |

**输出字段**：`ts_code, symbol, name, area, industry, market, list_date, ...`

**示例**
```python
df = pro.stock_basic(exchange="", list_status="L", fields="ts_code,symbol,name,industry,list_date")
```

---

### 3. `trade_cal` — 交易日历（2000 积分）
获取交易所交易日历，常用于判断是否交易日、取上一交易日。

**输入参数**

| 参数 | 类型 | 必选 | 说明 |
|------|------|------|------|
| exchange | str | 否 | 交易所（默认上交所） |
| start_date / end_date | str | 否 | 日期区间 `YYYYMMDD` |
| is_open | str | 否 | `1` 交易 / `0` 休市 |

**输出字段**：`exchange, cal_date, is_open, pretrade_date`

---

### 4. `adj_factor` — 复权因子（2000 积分起）
获取股票复权因子，用于将未复权价格换算为前/后复权价格。

**输入参数**：`ts_code, trade_date, start_date, end_date`

**输出字段**：`ts_code, trade_date, adj_factor`

**复权换算公式**
```
前复权价 = 当日价 × 当日复权因子 / 最新复权因子
后复权价 = 当日价 × 当日复权因子
```

---

### 5. `daily_basic` — 每日指标
在日线基础上补充换手率、市盈率（PE/PETTM）、市净率（PB）、市销率（PS）、股息率等。

**输出字段**：`ts_code, trade_date, close, turnover_rate, pe, pe_ttm, pb, ps, ps_ttm, dv_ratio, dv_ttm, total_mv, float_mv`

---

### 6. `moneyflow` — 个股资金流向（2000 积分起）
获取大单/中单/小单的成交量与净额，用于研判主力资金动向。

**输入参数**：`ts_code, start_date, end_date`（或 `trade_date`）

**输出字段**：`ts_code, trade_date, buy_sm_vol, sell_sm_vol, buy_md_vol, sell_md_vol, buy_lg_vol, sell_lg_vol, buy_elg_vol, sell_elg_vol, net_mf_vol, net_mf_amount`

---

### 7. `fina_indicator` — 财务指标（2000 积分起）
获取公司盈利能力、成长能力、偿债能力等核心财务指标。

**输入参数**：`ts_code, start_date, end_date, fields, period`

**输出字段**：`ts_code, ann_date, end_date, eps, bps, roe, roa, grossprofit_margin, debt_to_assets, ...`

---

## 五、调用限制与最佳实践

1. **限频**：Tushare 有每分钟调用次数限制（社区常见约 80~500 次/分钟，视积分）。本项目在 `TushareFetcher` 中已内置限流（`rate_limit_per_minute=80`）。
2. **单笔行数**：如 `daily` 单次最多返回约 5000 行。拉取长周期历史数据时，建议**按 `trade_date` 分段循环**请求并落盘到本地，每日增量更新。
3. **复权**：`daily` 本身返回**未复权**价格；需要复权行情请用 `pro_bar(adj='qfq'/'hfq')` 或结合 `adj_factor` 自行计算。
4. **代码后缀**：股票代码必须带交易所后缀（`SH`/`SZ`/`BJ`），如 `600519.SH`、`000001.SZ`。

---

## 六、官方文档参考

- 数据接口总览：https://tushare.pro/document/2
- 通用行情（pro_bar / 均线）：https://tushare.pro/document/1?doc_id=109
- 复权因子：https://tushare.pro/wctapi/documents/28.md
- 交易日历：https://tushare.pro/wctapi/documents/26.md
- 在线调试工具：https://tushare.pro/webclient/
