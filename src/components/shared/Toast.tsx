// 全局 Toast 提示
import React, { useEffect } from 'react';
import { useUIStore } from '../../stores';
import { motion, AnimatePresence } from 'framer-motion';

const Toast: React.FC = () => {
  const message = useUIStore((s) => s.toastMessage);
  const type = useUIStore((s) => s.toastType);
  const clearToast = useUIStore((s) => s.clearToast);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(clearToast, 2500);
      return () => clearTimeout(timer);
    }
  }, [message, clearToast]);

  const bgColor =
    type === 'success' ? 'bg-cozy-softGreen/90' :
    type === 'error' ? 'bg-cozy-blush/90' :
    'bg-cozy-warmBrown/80';

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className={`
            absolute bottom-24 left-1/2 -translate-x-1/2 z-50
            px-5 py-3 rounded-2xl shadow-lg backdrop-blur-sm text-white
            text-sm font-medium whitespace-nowrap ${bgColor}
          `}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;
