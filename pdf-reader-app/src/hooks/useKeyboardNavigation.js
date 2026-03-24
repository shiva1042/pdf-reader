import { useEffect, useRef } from 'react';
import { ZOOM_STEP } from '../utils/constants';

export function useKeyboardNavigation({
  onNext, onPrev, onZoom, onToggleFit,
  onScrollUp, onScrollDown,
  onToggleBookmark, onToggleSearch, onToggleBookmarkPanel,
  onEscape, disabled,
}) {
  const callbacksRef = useRef({});
  callbacksRef.current = {
    onNext, onPrev, onZoom, onToggleFit,
    onScrollUp, onScrollDown,
    onToggleBookmark, onToggleSearch, onToggleBookmarkPanel,
    onEscape,
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (disabled) {
        // Only Escape works when disabled (to close modals)
        if (e.key === 'Escape') {
          e.preventDefault();
          callbacksRef.current.onEscape?.();
        }
        return;
      }

      const cb = callbacksRef.current;
      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          cb.onNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          cb.onPrev();
          break;
        case 'ArrowDown':
          e.preventDefault();
          cb.onScrollDown();
          break;
        case 'ArrowUp':
          e.preventDefault();
          cb.onScrollUp();
          break;
        case '+':
        case '=':
          cb.onZoom(ZOOM_STEP);
          break;
        case '-':
          cb.onZoom(-ZOOM_STEP);
          break;
        case 'f':
          cb.onToggleFit();
          break;
        case 'b':
          cb.onToggleBookmark?.();
          break;
        case 's':
        case '/':
          e.preventDefault();
          cb.onToggleSearch?.();
          break;
        case 'l':
          cb.onToggleBookmarkPanel?.();
          break;
        case 'Escape':
          e.preventDefault();
          cb.onEscape?.();
          break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [disabled]);
}
