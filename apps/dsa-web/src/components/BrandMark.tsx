import React from 'react';

type Variant = 'icon' | 'horizontal';
type Theme = 'light' | 'dark';

interface BrandMarkProps {
  /** icon: 仅标记（方形）; horizontal: 图标 + 中英文品牌名 */
  variant?: Variant;
  /** icon 变体为正方形边长(px); horizontal 变体为 logo 高度(px) */
  size?: number;
  /** 强制主题（仅 horizontal 生效）；不传则依据 Tailwind `dark` 类自动切换 */
  theme?: Theme;
  className?: string;
  title?: string;
}

/**
 * 如意金股 / RuyiDailyStockAnalysis 品牌标记。
 * - icon: 内联 SVG（金底圆角块 + 如意云头 + 上升 K 线 + AI 节点）
 * - horizontal: logo-light.svg / logo-dark.svg（图标 + 中英文品牌名）
 */

const BASE = '/brand';

function InlineIcon({ size, className, title }: { size: number; className?: string; title: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <linearGradient id="ruyiGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F8DA7A" />
          <stop offset="0.5" stopColor="#E4B53C" />
          <stop offset="1" stopColor="#A9781B" />
        </linearGradient>
        <linearGradient id="ruyiShine" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* 金底圆角块 */}
      <rect x="40" y="40" width="432" height="432" rx="104" fill="url(#ruyiGold)" />
      <rect x="40" y="40" width="432" height="432" rx="104" fill="url(#ruyiShine)" />
      <rect x="56" y="56" width="400" height="400" rx="92" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="6" />
      {/* 如意云头（顶部） */}
      <path d="M176 196 C150 196 150 150 186 146 C196 112 248 104 262 132 C268 110 320 110 330 146 C366 150 366 196 340 196 C300 208 216 208 176 196 Z" fill="#FFFFFF" />
      {/* 上升 K 线（金融走势） */}
      <path d="M168 396 L240 330 L296 348 L256 214" fill="none" stroke="#FFFFFF" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" />
      {/* AI 量化节点（起点菱形） */}
      <rect x="152" y="380" width="32" height="32" rx="8" transform="rotate(45 168 396)" fill="#FFFFFF" />
    </svg>
  );
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'icon',
  size = 32,
  theme,
  className,
  title = '如意金股 RuyiDailyStockAnalysis',
}) => {
  if (variant === 'icon') {
    return <InlineIcon size={size} className={className} title={title} />;
  }

  const height = size;
  const style: React.CSSProperties = { height };

  // 强制主题
  if (theme === 'dark') {
    return (
      <img
        src={`${BASE}/logo-dark.svg`}
        height={height}
        alt={title}
        title={title}
        className={className}
        style={style}
        draggable={false}
      />
    );
  }
  if (theme === 'light') {
    return (
      <img
        src={`${BASE}/logo-light.svg`}
        height={height}
        alt={title}
        title={title}
        className={className}
        style={style}
        draggable={false}
      />
    );
  }

  // 自动：浅色默认，深色下切换
  const clsLight = [className, 'dark:hidden'].filter(Boolean).join(' ');
  const clsDark = [className, 'hidden', 'dark:block'].filter(Boolean).join(' ');
  return (
    <>
      <img
        src={`${BASE}/logo-light.svg`}
        height={height}
        alt={title}
        title={title}
        className={clsLight}
        style={style}
        draggable={false}
      />
      <img
        src={`${BASE}/logo-dark.svg`}
        height={height}
        alt={title}
        title={title}
        className={clsDark}
        style={style}
        draggable={false}
      />
    </>
  );
};

export default BrandMark;
