import { useEffect } from 'react';

export function useEscapeKey(enabled, onClose) {
  useEffect(() => {
    if (!enabled) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [enabled, onClose]);
}
