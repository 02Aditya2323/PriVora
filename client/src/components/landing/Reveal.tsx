import React, { useEffect, useRef, useState } from 'react';

type RevealTag = 'div' | 'section' | 'li' | 'article' | 'header' | 'footer';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Stagger slot 0-6, expressed as a class so no inline styles are required. */
  delay?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  as?: RevealTag;
  once?: boolean;
}

/**
 * Reveals content on scroll using IntersectionObserver. Motion is defined in CSS
 * and is automatically neutralised by `prefers-reduced-motion`.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  as = 'div',
  once = true,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const Tag = as as React.ElementType;
  const classes = [
    'reveal',
    delay > 0 ? `reveal-d${delay}` : '',
    visible ? 'is-visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag ref={ref as never} className={classes}>
      {children}
    </Tag>
  );
};
