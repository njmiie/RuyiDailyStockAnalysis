from __future__ import annotations

import os
import sys
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv

# 项目根目录：examples/北科大2026 -> 上两级
PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(PROJECT_ROOT / ".env")

import tushare as ts


def get_token() -> str:
    """从 .env 读取 TUSHARE_TOKEN。"""
    token = os.getenv("TUSHARE_TOKEN", "").strip()
    if not token:
        raise RuntimeError("未在 .env 中找到 TUSHARE_TOKEN，请先配置后重试")
    return token


def demo_stock_basic(pro) -> None:
    """[基础接口·120积分] 股票列表：取全市场列表并展示前 5 只。"""
    print("\n[1] stock_basic — 股票列表（基础接口，120积分）")
    df = pro.stock_basic(exchange="", list_status="L", fields="ts_code,symbol,name,industry,list_date")
    total = len(df)
    print(df.head(5).to_string(index=False))
    print(f"→ 全市场上市公司总数：{total} 只")


def demo_daily(pro) -> None:
    """[基础接口·120积分] 日线行情：拉取平安银行最近数个交易日。"""
    print("\n[2] daily — 日线行情（基础接口，120积分）")
    df = pro.daily(ts_code="000001.SZ", start_date="20260710", end_date="20260716")
    print(df.to_string(index=False))


def safe_call(label: str, fn) -> bool:
    """带容错的接口探测：成功则打印摘要，失败则打印原因（多为积分不足）。"""
    print(f"\n{label}")
    try:
        result = fn()
        if isinstance(result, pd.DataFrame):
            n = len(result)
            cols = list(result.columns)[:8]
            print(f"→ 成功，返回 {n} 行；部分字段：{cols}")
            if n:
                print(result.head(3).to_string(index=False))
        else:
            print(f"→ 成功，返回：{result}")
        return True
    except Exception as exc:  # noqa: BLE001
        msg = str(exc)
        if "权限" in msg or "积分" in msg:
            reason = "权限/积分不足"
        else:
            reason = "调用异常"
        print(f"→ 未成功（{reason}）：{msg[:140]}")
        return False


def main() -> int:
    try:
        token = get_token()
    except Exception as exc:  # noqa: BLE001
        print(exc)
        return 1

    ts.set_token(token)
    pro = ts.pro_api()

    print("=" * 64)
    print("Tushare 综合应用演示  |  北科大2026 / 06")
    print("=" * 64)
    print(f"Token 已加载（前6位：{token[:6]}…，长度 {len(token)}）")

    ok: list[str] = []
    need: list[str] = []

    # —— 基础接口（新账号 120 积分即可，预期成功）——
    try:
        demo_stock_basic(pro)
        ok.append("stock_basic")
    except Exception as exc:  # noqa: BLE001
        print(f"stock_basic 失败：{exc}")
        need.append("stock_basic")

    try:
        demo_daily(pro)
        ok.append("daily")
    except Exception as exc:  # noqa: BLE001
        print(f"daily 失败：{exc}")
        need.append("daily")

    # —— 进阶接口（多为 2000 积分起，按当前账号积分可能受限）——
    if safe_call("[3] daily_basic — 每日指标（需积分）",
                 lambda: pro.daily_basic(ts_code="000001.SZ", start_date="20260710", end_date="20260716")):
        ok.append("daily_basic")
    else:
        need.append("daily_basic")

    if safe_call("[4] moneyflow — 个股资金流向（2000积分起）",
                 lambda: pro.moneyflow(ts_code="000001.SZ", start_date="20260710", end_date="20260716")):
        ok.append("moneyflow")
    else:
        need.append("moneyflow")

    if safe_call("[5] fina_indicator — 财务指标（2000积分起）",
                 lambda: pro.fina_indicator(ts_code="000001.SZ")):
        ok.append("fina_indicator")
    else:
        need.append("fina_indicator")

    if safe_call("[6] trade_cal — 交易日历（2000积分）",
                 lambda: pro.trade_cal(exchange="SSE", start_date="20260701", end_date="20260717")):
        ok.append("trade_cal")
    else:
        need.append("trade_cal")

    if safe_call("[7] adj_factor — 复权因子（2000积分起）",
                 lambda: pro.adj_factor(ts_code="000001.SZ", start_date="20260701", end_date="20260716")):
        ok.append("adj_factor")
    else:
        need.append("adj_factor")

    print("\n" + "=" * 64)
    print("汇总")
    print("=" * 64)
    print(f"本次成功调用的接口（{len(ok)}）：{', '.join(ok) if ok else '无'}")
    print(f"因积分/权限未调用的接口（{len(need)}）：{', '.join(need) if need else '无'}")
    if need:
        print("提示：上述接口需更高积分（多为 2000 起）。在 Tushare 个人中心完成任务攒够积分后，")
        print("      这些接口将自动可用，无需修改本脚本。详见 docs/数据源/Tushare接口文档.md。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
