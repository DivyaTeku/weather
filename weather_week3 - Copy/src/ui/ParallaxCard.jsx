import React, { useRef, useEffect } from 'react';

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

const ParallaxCard = ({ children, maxRotate = 10, scale = 1.02 }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let raf = null;
    let current = { rx: 0, ry: 0, s: 1 };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const ry = clamp((dx / (r.width / 2)) * maxRotate, -maxRotate, maxRotate);
      const rx = clamp((-dy / (r.height / 2)) * maxRotate, -maxRotate, maxRotate);
      const s = scale;

      current = { rx, ry, s };

      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(900px) rotateX(${current.rx}deg) rotateY(${current.ry}deg) scale(${current.s})`;
      });
    };

    const onLeave = () => {
      if (raf) cancelAnimationFrame(raf);
      el.style.transition = 'transform 420ms cubic-bezier(.22,.9,.3,1)';
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
      setTimeout(() => { el.style.transition = ''; }, 450);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    el.addEventListener('mousedown', onLeave);

    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      el.removeEventListener('mousedown', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [maxRotate, scale]);

  return (
    <div ref={ref} className="parallax-card">
      {children}
    </div>
  );
};

export default ParallaxCard;
