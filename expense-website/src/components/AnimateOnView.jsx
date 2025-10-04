import React, { useRef, useEffect, useState } from 'react';

export default function AnimateOnView({ children, className = '', animateClass = 'reveal-up', threshold = 0.15, rootMargin = '0px' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const node = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(node);
          }
        });
      },
      { threshold, rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return (
    <div ref={ref} className={`${className} ${visible ? `${animateClass} is-visible` : 'is-hidden'}`}>
      {children}
    </div>
  );
}
