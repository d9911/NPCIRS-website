import { useRef, type PointerEvent } from 'react';

/** Max tilt angle, degrees. */
const MAX_TILT_DEG = 6;

export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onPointerMove = (e: PointerEvent<T>) => {
    const el = ref.current;
    if (!el || reduced || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1100px) rotateX(${-y * MAX_TILT_DEG}deg) rotateY(${x * MAX_TILT_DEG}deg)`;
  };
  const onPointerLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return { ref, onPointerMove, onPointerLeave };
}
