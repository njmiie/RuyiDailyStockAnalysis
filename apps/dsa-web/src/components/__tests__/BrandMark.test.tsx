import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrandMark } from '../BrandMark';

describe('BrandMark (如意金股 / RuyiDailyStockAnalysis)', () => {
  it('icon 变体渲染 icon.svg 且为方形尺寸', () => {
    render(<BrandMark variant="icon" size={40} />);
    const img = screen.getByAltText(/如意金股/) as HTMLImageElement;
    expect(img.getAttribute('src')).toContain('/brand/icon.svg');
    expect(img.width).toBe(40);
    expect(img.height).toBe(40);
  });

  it('horizontal 自动变体同时输出浅色与深色 logo', () => {
    const { container } = render(<BrandMark variant="horizontal" size={48} />);
    const imgs = container.querySelectorAll('img');
    expect(imgs.length).toBe(2);
    expect(imgs[0].getAttribute('src')).toContain('/brand/logo-light.svg');
    expect(imgs[1].getAttribute('src')).toContain('/brand/logo-dark.svg');
    expect(imgs[0].className).toContain('dark:hidden');
    expect(imgs[1].className).toContain('dark:block');
  });

  it('horizontal 强制 dark 主题只输出深色 logo', () => {
    render(<BrandMark variant="horizontal" theme="dark" size={48} />);
    const img = screen.getByAltText(/如意金股/) as HTMLImageElement;
    expect(img.getAttribute('src')).toContain('/brand/logo-dark.svg');
  });

  it('horizontal 强制 light 主题只输出浅色 logo', () => {
    render(<BrandMark variant="horizontal" theme="light" size={48} />);
    const img = screen.getByAltText(/如意金股/) as HTMLImageElement;
    expect(img.getAttribute('src')).toContain('/brand/logo-light.svg');
  });
});
