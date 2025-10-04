import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AnimatedToast({ open, message = '', onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} transition={{ duration: 0.28 }} className="animated-toast" role="status" aria-live="polite">
          <div className="toast-inner">
            <div>{message}</div>
            <button onClick={onClose} aria-label="Close">✕</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
