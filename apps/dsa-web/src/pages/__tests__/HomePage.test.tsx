import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { UiLanguageProvider } from '../../contexts/UiLanguageContext';
import HomePage from '../HomePage';

// 布局测试只验证 HomePage 自身的布局槽位（根容器 / 报告滚动区），
// 因此把数据 hooks 与重型子组件替换为安全桩件，避免网络请求与交互逻辑介入。
vi.mock('../hooks', () => ({
  useHomeDashboardState: () => ({
    query: '',
    inputError: null,
    duplicateError: null,
    error: null,
    isAnalyzing: false,
    selectedReport: null,
    isLoadingReport: false,
    isHistoryTrendOpen: false,
    marketReviewHistoryItems: [],
    stockHistoryItems: [],
    stockHistoryTotal: 0,
    stockHistoryHasMore: false,
    isLoadingStockHistory: false,
    isLoadingMoreStockHistory: false,
    stockHistoryError: null,
    stockHistoryFilters: {},
    activeTasks: [],
    markdownDrawerOpen: false,
    setQuery: vi.fn(),
    clearError: vi.fn(),
    loadInitialHistory: vi.fn(),
    refreshHistory: vi.fn(),
    refreshHistoryForCompletedTask: vi.fn(),
    loadMarketReviewHistory: vi.fn(),
    refreshMarketReviewHistory: vi.fn(),
    selectHistoryItem: vi.fn(),
    submitAnalysis: vi.fn(),
    notify: false,
    setNotify: vi.fn(),
    syncTaskCreated: vi.fn(),
    syncTaskUpdated: vi.fn(),
    syncTaskFailed: vi.fn(),
    refreshActiveTasks: vi.fn(),
    removeTask: vi.fn(),
    openMarkdownDrawer: vi.fn(),
    closeMarkdownDrawer: vi.fn(),
    openHistoryTrend: vi.fn(),
    closeHistoryTrend: vi.fn(),
    setStockHistoryRange: vi.fn(),
    loadMoreStockHistory: vi.fn(),
    stockBarItems: [],
    isLoadingStockBar: false,
    stockBarRefreshFailed: false,
    loadStockBar: vi.fn(),
    refreshStockBar: vi.fn(),
  }),
  useDashboardLifecycle: vi.fn(),
}));

vi.mock('../hooks/useWatchlist', () => ({
  useWatchlist: () => ({
    watchlistCodes: [],
    isLoading: false,
    isActioning: false,
    actionMessage: null,
    addToWatchlist: vi.fn(),
    removeFromWatchlist: vi.fn(),
    refresh: vi.fn(),
    toggleWatchlist: vi.fn(),
    isInWatchlist: vi.fn().mockReturnValue(false),
  }),
}));

vi.mock('../api/agent', () => ({
  agentApi: { getSkills: vi.fn().mockResolvedValue({ skills: [] }) },
}));

vi.mock('../api/systemConfig', () => ({
  systemConfigApi: { getSetupStatus: vi.fn().mockResolvedValue({ isComplete: true }) },
}));

vi.mock('../components/tasks/TaskPanel', () => ({ TaskPanel: () => null }));
vi.mock('../components/watchlist/HomeStockWorkspace', () => ({ HomeStockWorkspace: () => null }));

function renderHome() {
  return render(
    <UiLanguageProvider>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </UiLanguageProvider>,
  );
}

describe('HomePage 宽屏布局', () => {
  it('仪表盘根容器填满高度且不被宽度限制', () => {
    renderHome();
    const dash = screen.getByTestId('home-dashboard');
    expect(dash.className).toContain('h-full');
    expect(dash.className).toContain('min-w-0');
    expect(dash.className).toContain('min-h-0');
    expect(dash.className).not.toContain('max-w-6xl');
    expect(dash.className).not.toContain('mx-auto');
    expect(dash.className).not.toContain('h-[calc(100vh');
  });

  it('报告区纵向可滚动、横向裁剪溢出', () => {
    renderHome();
    const scroll = screen.getByTestId('home-dashboard-scroll');
    expect(scroll.className).toContain('overflow-y-auto');
    expect(scroll.className).toContain('overflow-x-hidden');
    expect(scroll.className).not.toContain('overflow-x-auto');
  });
});
