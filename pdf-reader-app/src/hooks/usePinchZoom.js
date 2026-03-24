import { useEffect, useRef } from 'react';
import { MIN_ZOOM, MAX_ZOOM } from '../utils/constants';

export function usePinchZoom(containerRef, onScaleChange) {
  const initialDistRef = useRef(null);
  const initialScaleRef = useRef(1);
  const scaleRef = useRef(1);

  // Keep scaleRef in sync
  useEffect(() => {
    const onScale = (s) => {
      scaleRef.current = s;
      onScaleChange(s);
    };

    const el = containerRef.current;
    if (!el) return;

    const getDistance = (t1, t2) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        initialDistRef.current = getDistance(e.touches[0], e.touches[1]);
        initialScaleRef.current = scaleRef.current;
      }
    };

    const onTouchMove = (e) => {
      if (e.touches.length === 2 && initialDistRef.current) {
        e.preventDefault();
        const dist = getDistance(e.touches[0], e.touches[1]);
        const ratio = dist / initialDistRef.current;
        const newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, initialScaleRef.current * ratio));
        onScale(newScale);
      }
    };

    const onTouchEnd = () => {
      initialDistRef.current = null;
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [containerRef, onScaleChange]);

  // Update scaleRef when scale changes externally
  return {
    setScale: (s) => { scaleRef.current = s; },
  };
}
