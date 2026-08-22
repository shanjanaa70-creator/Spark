import React, { useEffect, useRef, useState } from 'react';

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export const CosmicCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const isHoveredRef = useRef(false);
  const isClickingRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);
  const ripplesRef = useRef<ClickRipple[]>([]);

  useEffect(() => {
    // Detect touch-only devices to avoid showing custom cursor on pure touch screens
    if (window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (target) {
        const isClickable =
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.getAttribute('role') === 'button' ||
          target.closest('button') !== null ||
          target.closest('a') !== null ||
          target.classList.contains('interactive') ||
          target.tagName === 'INPUT';
        isHoveredRef.current = isClickable;
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      isClickingRef.current = true;
      // Add subtle celestial shockwave ring
      ripplesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: isHoveredRef.current ? 45 : 32,
        alpha: 0.8,
        color: isHoveredRef.current ? '#67e8f9' : '#a5b4fc'
      });
    };

    const onMouseUp = () => {
      isClickingRef.current = false;
    };

    const onMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);

    // High-performance smooth animation loop with smooth lerping
    const render = () => {
      // Damped smooth spring-like follow for outer ring
      const ease = 0.22;
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * ease;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * ease;

      const mx = mousePos.current.x;
      const my = mousePos.current.y;
      const rx = ringPos.current.x;
      const ry = ringPos.current.y;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%) scale(${
          isClickingRef.current ? 0.7 : isHoveredRef.current ? 1.4 : 1
        })`;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${
          isClickingRef.current ? 0.85 : isHoveredRef.current ? 1.6 : 1
        })`;
        ringRef.current.style.borderColor = isHoveredRef.current
          ? 'rgba(103, 232, 249, 0.8)'
          : 'rgba(255, 255, 255, 0.4)';
        ringRef.current.style.backgroundColor = isHoveredRef.current
          ? 'rgba(103, 232, 249, 0.08)'
          : 'transparent';
      }

      // Draw subtle click shockwave ripples on 2D canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rip = ripplesRef.current[i];
        rip.radius += (rip.maxRadius - rip.radius) * 0.18 + 0.5;
        rip.alpha *= 0.88;

        if (rip.alpha <= 0.02 || rip.radius >= rip.maxRadius - 1) {
          ripplesRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rip.color;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = rip.alpha;
        ctx.shadowColor = rip.color;
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [isVisible]);

  return (
    <>
      {/* Click shockwave canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* Outer Smooth Trailing Ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 w-8 h-8 rounded-full border pointer-events-none z-50 transition-colors duration-200 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          boxShadow: '0 0 14px rgba(103, 232, 249, 0.25)',
          willChange: 'transform, border-color'
        }}
      />

      {/* Inner Pinpoint Stardust Core */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-2 h-2 rounded-full pointer-events-none z-50 bg-white transition-opacity duration-200 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          boxShadow: '0 0 8px #ffffff, 0 0 16px #67e8f9',
          willChange: 'transform'
        }}
      />
    </>
  );
};
