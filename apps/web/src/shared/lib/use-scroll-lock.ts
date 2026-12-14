import { useEffect } from 'react';

let locks = 0;

export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    if (locks === 0) {
      root.style.overflow = 'hidden';
      root.style.overscrollBehavior = 'none';
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) {
        root.style.overflow = '';
        root.style.overscrollBehavior = '';
      }
    };
  }, [active]);
}
