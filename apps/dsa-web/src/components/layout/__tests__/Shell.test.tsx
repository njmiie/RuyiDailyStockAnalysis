import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { UiLanguageProvider } from '../../../contexts/UiLanguageContext';
import { Shell } from '../Shell';

// 布局测试只验证 Shell 自身的布局槽位，重型子组件以桩件替代，避免受
// 主题/语言切换、抽屉等交互逻辑影响。
vi.mock('../SidebarNav', () => ({ SidebarNav: () => null }));
vi.mock('../../theme/ThemeToggle', () => ({ ThemeToggle: () => null }));
vi.mock('../../i18n/UiLanguageToggle', () => ({ UiLanguageToggle: () => null }));
vi.mock('../../common/Drawer', () => ({ Drawer: () => null }));

function renderShell() {
  return render(
    <UiLanguageProvider>
      <MemoryRouter>
        <Shell />
      </MemoryRouter>
    </UiLanguageProvider>,
  );
}

describe('Shell 宽屏布局', () => {
  it('根容器铺满视口且不再固定整块画布', () => {
    const { container } = renderShell();
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('h-dvh');
    expect(root.className).toContain('w-full');
    expect(root.className).toContain('overflow-hidden');
    expect(root.className).not.toContain('min-h-screen');
  });

  it('内容容器为全宽全高、无最大宽度且不居中', () => {
    const { container } = renderShell();
    const root = container.firstElementChild as HTMLElement;
    // 根容器子节点：[0] 移动端顶栏(fixed) [1] 主体 flex 容器 [2] Drawer(桩件 null)
    const inner = root.children[1] as HTMLElement;
    expect(inner.className).toContain('h-dvh');
    expect(inner.className).toContain('w-full');
    expect(inner.className).toContain('overflow-hidden');
    expect(inner.className).not.toContain('max-w-[1680px]');
    expect(inner.className).not.toContain('mx-auto');
  });
});
