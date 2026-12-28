import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  createSpringController,
  project,
  rubberband,
  triggerSubtleHaptic,
  VelocityTracker,
  type SpringController,
} from '../utils/spring';

interface FluidSheetProps {
  ariaLabel: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Apple-style Fluid Sheet / Modal:
 * - Bottom-anchored on mobile, centered on desktop
 * - 1:1 vertical drag tracking from exact grab point (Pointer Events + capture)
 * - Progressive rubber-banding when dragged upward past 0
 * - Momentum projection & velocity handoff on release
 * - Fully interruptible mid-flight (grabbing while settling picks up live y!)
 */
export const FluidSheet: React.FC<FluidSheetProps> = ({
  ariaLabel,
  onClose,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const springRef = useRef<SpringController | null>(null);
  const draggingRef = useRef(false);
  const grabStartYRef = useRef(0);
  const sheetStartYRef = useRef(0);
  const closingRef = useRef(false);
  const velRef = useRef(new VelocityTracker());

  const applyVisuals = (y: number) => {
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (sheet) {
      sheet.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
    if (backdrop) {
      const progress = Math.max(0, Math.min(1, y / 340));
      backdrop.style.opacity = String(1 - progress * 0.9);
    }
  };

  useEffect(() => {
    const startOffset = 56;
    const ctrl = createSpringController(startOffset, applyVisuals);
    springRef.current = ctrl;
    // Critically damped arrival (no bounce when opening)
    ctrl.animateTo(0, { dampingRatio: 1.0, response: 0.34 });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissWithSpring(0);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      ctrl.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismissWithSpring = (initialVelocity = 0) => {
    if (closingRef.current) return;
    closingRef.current = true;
    const ctrl = springRef.current;
    if (!ctrl) {
      onClose();
      return;
    }
    const exitTarget = Math.max(460, window.innerHeight * 0.65);
    ctrl.animateTo(exitTarget, {
      dampingRatio: 1.0,
      response: 0.28,
      velocity: Math.max(initialVelocity, 420),
      onRest: onClose,
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Do not hijack taps on interactive controls inside the sheet header
    if (target.closest('button, a, input, select, textarea')) return;

    closingRef.current = false;
    draggingRef.current = true;
    const currentY = springRef.current?.getValue() ?? 0;
    springRef.current?.stop();
    grabStartYRef.current = e.clientY;
    sheetStartYRef.current = currentY;
    velRef.current.reset(e.clientX, e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    velRef.current.add(e.clientX, e.clientY);
    const rawY = sheetStartYRef.current + (e.clientY - grabStartYRef.current);
    // Soft rubber-band when dragging upward past resting edge (0)
    const visualY = rawY < 0 ? rubberband(rawY, 260, 0.55) : rawY;
    springRef.current?.setImmediate(visualY);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const currentY = springRef.current?.getValue() ?? 0;
    const { vy } = velRef.current.getVelocity();
    const projectedY = currentY + project(vy, 0.994);

    if (projectedY > 140) {
      triggerSubtleHaptic(10);
      dismissWithSpring(vy);
    } else {
      // Slight bounce only because gesture carried release momentum
      springRef.current?.animateTo(0, {
        dampingRatio: Math.abs(vy) > 120 ? 0.84 : 1.0,
        response: 0.34,
        velocity: vy,
      });
    }
  };

  const content = (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5">
      {/* Dimming scrim synced continuously to sheet y */}
      <div
        ref={backdropRef}
        onClick={() => dismissWithSpring(0)}
        className="fixed inset-0 bg-black/45 transition-opacity"
        style={{ opacity: 0 }}
      />

      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        onClick={(e) => e.stopPropagation()}
        style={{ transform: 'translate3d(0, 56px, 0)' }}
        className={`glass-sheet relative z-10 flex max-h-[92dvh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl`}
      >
        {/* Grabber handle — drag zone for 1:1 dismissal */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="flex shrink-0 touch-none cursor-grab active:cursor-grabbing flex-col items-center pt-2.5 pb-1 select-none"
        >
          <span className="h-1.5 w-10 rounded-full bg-[var(--ink-muted)]/35" />
        </div>

        <div className="flex flex-1 min-h-0 flex-col overflow-hidden">{children}</div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
