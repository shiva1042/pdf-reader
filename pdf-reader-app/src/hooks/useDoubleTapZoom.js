import { useRef, useCallback } from 'react';
import { DOUBLE_TAP_DELAY, DOUBLE_TAP_ZOOM } from '../utils/constants';

export function useDoubleTapZoom(onToggleZoom) {
  const lastTapRef = useRef(0);

  const handleTap = useCallback((e) => {
    const now = Date.now();
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      e.preventDefault();
      onToggleZoom();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  }, [onToggleZoom]);

  return handleTap;
}
