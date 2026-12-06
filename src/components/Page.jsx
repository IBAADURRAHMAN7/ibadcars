import { useEffect } from 'react';
import { motion } from 'framer-motion';

// Route-level transition: pages slide in like screens in a native app.
export default function Page({ title, className = '', children }) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
  return (
    <motion.main
      className={`page ${className}`}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.28, ease: [0.25, 0.8, 0.25, 1] }}
    >
      {children}
    </motion.main>
  );
}
