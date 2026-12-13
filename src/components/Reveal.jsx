import { useEffect, useRef, useState } from 'react';

/**
 * Hiện nguyên khối mượt mà khi lướt tới
 */
export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-block ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/**
 * Hiện từng chữ nối tiếp nhau khi lướt tới
 */
export function RevealText({ text, as: Tag = 'p', className = '', baseDelay = 0, step = 35 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = String(text).split(' ');

  return (
    <Tag ref={ref} className={`reveal-text ${visible ? 'is-visible' : ''} ${className}`}>
      {words.map((word, index) => (
        <span key={index} className="word-wrap">
          <span
            className="word-inner"
            style={{ transitionDelay: `${baseDelay + index * step}ms` }}
          >
            {word}
          </span>
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}