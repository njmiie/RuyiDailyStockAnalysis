import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { UiLanguageProvider } from '../../../contexts/UiLanguageContext';
import { ReportOverview } from '../ReportOverview';
import type { ReportMeta, ReportSummary } from '../../../types/analysis';

const meta: ReportMeta = {
  queryId: 'q-1',
  stockCode: '600519',
  stockName: '贵州茅台',
  reportType: 'detailed',
  createdAt: '2026-07-17T08:00:00+08:00',
};

const summary: ReportSummary = {
  analysisSummary: '示例分析结论。',
  operationAdvice: '持有观望。',
  trendPrediction: '区间震荡。',
  sentimentScore: 62,
};

function renderOverview() {
  return render(
    <UiLanguageProvider>
      <MemoryRouter>
        <ReportOverview meta={meta} summary={summary} />
      </MemoryRouter>
    </UiLanguageProvider>,
  );
}

describe('ReportOverview 宽屏布局', () => {
  it('主区自适应 + 18rem 指标栏，而非三等分', () => {
    const { container } = renderOverview();
    const grids = Array.from(container.querySelectorAll('div.grid'));
    const mainGrid = grids.find((g) => g.className.includes('lg:grid-cols-[minmax(0,1fr)_18rem]'));
    expect(mainGrid).toBeDefined();
    expect(mainGrid?.className).toContain('lg:grid-cols-[minmax(0,1fr)_18rem]');
    expect(mainGrid?.className).not.toContain('lg:grid-cols-3');
  });

  it('窄屏自动堆叠为单列', () => {
    const { container } = renderOverview();
    const grids = Array.from(container.querySelectorAll('div.grid'));
    const mainGrid = grids.find((g) => g.className.includes('lg:grid-cols-[minmax(0,1fr)_18rem]'));
    expect(mainGrid?.className).toContain('grid-cols-1');
  });

  it('主信息列不再跨两等份轨道', () => {
    const { container } = renderOverview();
    const mainColumn = container.querySelector('div.space-y-5.min-w-0');
    expect(mainColumn).not.toBeNull();
    expect(mainColumn?.className).not.toContain('lg:col-span-2');
  });
});
