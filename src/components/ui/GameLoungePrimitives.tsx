import React, { useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  backLabel: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  backLabel,
  onBack,
  rightSlot
}) => (
  <header
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
      <button
        type="button"
        className="btn btn-secondary btn-icon"
        onClick={onBack}
        aria-label={backLabel}
      >
        <ArrowLeft size={20} />
      </button>
      <div style={{ minWidth: 0 }}>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.2 }}>{title}</h1>
        {subtitle && (
          <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
    {rightSlot && <div style={{ flexShrink: 0 }}>{rightSlot}</div>}
  </header>
);

interface LoungeSwitchProps {
  id?: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const LoungeSwitch: React.FC<LoungeSwitchProps> = ({
  id,
  label,
  description,
  checked,
  onChange
}) => (
  <button
    id={id}
    type="button"
    role="switch"
    aria-checked={checked}
    className="switch-row"
    style={{
      width: '100%',
      border: 'none',
      background: 'transparent',
      textAlign: 'left',
      color: 'var(--text-primary)',
      fontFamily: 'var(--font-body)'
    }}
    onClick={() => onChange(!checked)}
  >
    <span style={{ minWidth: 0, flex: 1 }}>
      <span style={{ display: 'block', fontSize: '0.93rem', fontWeight: 600 }}>{label}</span>
      {description && (
        <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
          {description}
        </span>
      )}
    </span>
    <span className="switch-track" data-checked={checked ? 'true' : 'false'} aria-hidden="true">
      <span className="switch-thumb" />
    </span>
  </button>
);

export interface PillTabItem<T extends string> {
  id: T;
  label: string;
}

interface PillTabBarProps<T extends string> {
  tabs: Array<PillTabItem<T>>;
  activeId: T;
  ariaLabel: string;
  onSelect: (id: T) => void;
}

export function PillTabBar<T extends string>({
  tabs,
  activeId,
  ariaLabel,
  onSelect
}: PillTabBarProps<T>): React.ReactElement {
  return (
    <nav className="pill-nav" aria-label={ariaLabel}>
      {tabs.map((item) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected}
            aria-current={selected ? 'page' : undefined}
            className="pill-nav-btn"
            onClick={() => onSelect(item.id)}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

interface SpotlightSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Desktop-only subtle spotlight highlight inspired by React Bits Spotlight Card.
 * Never affects layout or touch devices, and automatically disables under reduced-motion.
 */
export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  children,
  className = '',
  onPointerMove,
  ...rest
}) => {
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse') {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
      }
      onPointerMove?.(e);
    },
    [onPointerMove]
  );

  return (
    <div
      className={`spotlight-card ${className}`.trim()}
      onPointerMove={handlePointerMove}
      {...rest}
    >
      {children}
    </div>
  );
};
