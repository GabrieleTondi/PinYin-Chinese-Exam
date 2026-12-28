// Zero-dependency Apple Fluid Interfaces spring physics engine (WWDC 2018)

/**
 * Exact Apple exponential-decay momentum projection from "Designing Fluid Interfaces".
 * decelerationRate ≈ 0.998 for scroll-like throw; 0.992 for snappier cards/sheets.
 */
export function project(velocityPxPerSec: number, decelerationRate = 0.998): number {
  return (velocityPxPerSec / 1000) * (decelerationRate / (1 - decelerationRate));
}

/**
 * Exact Apple progressive boundary resistance (rubber-banding).
 */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  const safeDim = Math.max(1, dimension);
  return (overshoot * safeDim * constant) / (safeDim + constant * Math.abs(overshoot));
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function triggerSubtleHaptic(durationMs = 8): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // silently ignore if blocked by browser policy
    }
  }
}

export interface SpringOptions {
  /** 1.0 = critically damped (no overshoot, graceful default). ~0.8 = slight momentum bounce. */
  dampingRatio?: number;
  /** Time to approximately reach target, in seconds. Lower = snappier. */
  response?: number;
  /** Initial velocity in px/s carried over from a pointer gesture or interruption. */
  velocity?: number;
  /** Optional callback fired once the spring settles at its target. */
  onRest?: () => void;
}

export interface SpringController {
  getValue: () => number;
  getVelocity: () => number;
  setImmediate: (value: number) => void;
  animateTo: (target: number, options?: SpringOptions) => void;
  stop: () => void;
}

/**
 * Interruptible, velocity-preserving 1D spring controller using Apple's
 * dampingRatio + response parametrization.
 */
export function createSpringController(
  initialValue: number,
  onUpdate: (value: number) => void,
): SpringController {
  let value = initialValue;
  let velocity = 0;
  let target = initialValue;
  let rafId: number | null = null;
  let lastTime = 0;

  let stiffness = 0;
  let damping = 0;
  let onRestCb: (() => void) | undefined;

  const stop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTime = 0;
  };

  const step = (now: number) => {
    if (lastTime === 0) {
      lastTime = now;
      rafId = window.requestAnimationFrame(step);
      return;
    }
    const dt = Math.min(0.032, (now - lastTime) / 1000);
    lastTime = now;

    // Symplectic Euler integration with small substeps for stability on stiff springs
    const substeps = dt > 0.012 ? 2 : 1;
    const h = dt / substeps;
    for (let i = 0; i < substeps; i++) {
      const displacement = value - target;
      const springForce = -stiffness * displacement;
      const dampingForce = -damping * velocity;
      const acceleration = springForce + dampingForce;
      velocity += acceleration * h;
      value += velocity * h;
    }

    onUpdate(value);

    const isSettled = Math.abs(value - target) < 0.35 && Math.abs(velocity) < 3.5;
    if (isSettled) {
      value = target;
      velocity = 0;
      rafId = null;
      lastTime = 0;
      onUpdate(value);
      const cb = onRestCb;
      onRestCb = undefined;
      cb?.();
      return;
    }

    rafId = window.requestAnimationFrame(step);
  };

  return {
    getValue: () => value,
    getVelocity: () => velocity,
    setImmediate: (next: number) => {
      stop();
      value = next;
      target = next;
      velocity = 0;
      onRestCb = undefined;
      onUpdate(value);
    },
    animateTo: (nextTarget: number, options: SpringOptions = {}) => {
      const {
        dampingRatio = 1.0,
        response = 0.34,
        velocity: explicitVelocity,
        onRest,
      } = options;

      target = nextTarget;
      onRestCb = onRest;

      if (prefersReducedMotion()) {
        stop();
        value = nextTarget;
        velocity = 0;
        onUpdate(value);
        const cb = onRestCb;
        onRestCb = undefined;
        cb?.();
        return;
      }

      // Convert Apple (dampingRatio, response) -> (stiffness, damping) for unit mass
      const safeResp = Math.max(0.12, response);
      const omega = (2 * Math.PI) / safeResp;
      stiffness = omega * omega;
      damping = 2 * dampingRatio * omega;

      if (explicitVelocity !== undefined) {
        velocity = explicitVelocity;
      }

      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    },
    stop,
  };
}

interface Sample {
  x: number;
  y: number;
  t: number;
}

/**
 * Tracks a short sliding window of pointer samples (80ms) to calculate clean
 * release velocity (px/s) for velocity handoff and momentum projection.
 */
export class VelocityTracker {
  private samples: Sample[] = [];
  private readonly maxAgeMs = 85;

  reset(x: number, y: number, t: number = performance.now()): void {
    this.samples = [{ x, y, t }];
  }

  add(x: number, y: number, t: number = performance.now()): void {
    this.samples.push({ x, y, t });
    const cutoff = t - this.maxAgeMs;
    while (this.samples.length > 2 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
  }

  getVelocity(): { vx: number; vy: number } {
    if (this.samples.length < 2) return { vx: 0, vy: 0 };
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt < 0.004) return { vx: 0, vy: 0 };
    return {
      vx: (last.x - first.x) / dt,
      vy: (last.y - first.y) / dt,
    };
  }
}
