import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { createSpringController, type SpringController } from '../utils/spring';

export interface SegmentedItem<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedNavProps<T extends string> {
  items: SegmentedItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
  accentPill?: boolean;
}

/**
 * Apple Segmented Control with interruptible velocity-preserving
 * sliding spring indicator (independent X and Width springs).
 */
export function SegmentedNav<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = 'Segmented navigation',
  className = '',
  accentPill = false,
}: SegmentedNavProps<T>): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const xSpring = useRef<SpringController | null>(null);
  const wSpring = useRef<SpringController | null>(null);
  const hasMeasuredRef = useRef(false);

  const syncPill = useCallback(
    (animate: boolean) => {
      const btn = btnRefs.current[value];
      const container = containerRef.current;
      const pill = pillRef.current;
      if (!btn || !container || !pill) return;

      const cRect = container.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      const targetX = bRect.left - cRect.left;
      const targetW = bRect.width;

      if (targetW <= 0) return;

      if (!xSpring.current) {
        xSpring.current = createSpringController(targetX, (x) => {
          if (pillRef.current) {
            pillRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
          }
        });
      }
      if (!wSpring.current) {
        wSpring.current = createSpringController(targetW, (w) => {
          if (pillRef.current) {
            pillRef.current.style.width = `${w.toFixed(2)}px`;
          }
        });
      }

      pill.style.opacity = '1';
      if (!animate || !hasMeasuredRef.current) {
        xSpring.current.setImmediate(targetX);
        wSpring.current.setImmediate(targetW);
        hasMeasuredRef.current = true;
      } else {
        // Critically damped default: no overshoot on navigation chrome
        xSpring.current.animateTo(targetX, { dampingRatio: 1.0, response: 0.30 });
        wSpring.current.animateTo(targetW, { dampingRatio: 1.0, response: 0.30 });
      }
    },
    [value],
  );

  useLayoutEffect(() => {
    syncPill(hasMeasuredRef.current);
  }, [syncPill, items.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncPill(false));
    ro.observe(container);
    return () => ro.disconnect();
  }, [syncPill]);

  useEffect(() => {
    return () => {
      xSpring.current?.stop();
      wSpring.current?.stop();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center gap-0.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-1 ${className}`}
    >
      {/* Spring-driven sliding indicator pill */}
      <span
        ref={pillRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          boxShadow: accentPill
            ? '0 2px 8px rgba(0, 0, 0, 0.14)'
            : 'inset 0 1px 0 var(--glass-specular), 0 1px 3px rgba(20, 20, 19, 0.08), 0 4px 12px rgba(20, 20, 19, 0.05)',
        }}
        className={`pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg will-change-transform ${
          accentPill
            ? 'bg-[var(--accent)]'
            : 'bg-[var(--surface-elevated)] border border-[var(--border)]'
        }`}
      />

      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`pressable relative z-10 inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 2xl:px-3 text-[13px] 2xl:text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
              active
                ? accentPill
                  ? 'text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--ink)] font-semibold'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
