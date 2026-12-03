import { useEffect, useRef } from 'react';

// A rotating 3D particle globe with two orbit rings, drawn on a plain canvas.
// The 3D is done by hand: every point is rotated, then projected with perspective,
// so there is no 3D library to download. It follows the mouse and pauses when
// it is off screen or when the visitor prefers reduced motion.

const POINTS = 620;
const RING_STEPS = 160;
const CAMERA = 3.4; // distance of the camera from the globe centre

const hexToRgb = (hex) => {
  const clean = String(hex || '').trim().replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return Number.isNaN(n) || full.length !== 6 ? [201, 163, 93] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// Evenly spread points on a sphere (Fibonacci spiral)
const spherePoints = () => {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: POINTS }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / POINTS;
    const r = Math.sqrt(1 - y * y);
    const a = i * golden;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
};

const ringPoints = (radius, tilt) =>
  Array.from({ length: RING_STEPS + 1 }, (_, i) => {
    const a = (i / RING_STEPS) * Math.PI * 2;
    return [Math.cos(a) * radius, Math.sin(a) * radius * Math.sin(tilt), Math.sin(a) * radius * Math.cos(tilt)];
  });

export default function Hero3D({ accent = '#c9a35d' }) {
  const canvasRef = useRef(null);
  // Kept in a ref so a new accent colour is picked up without restarting the animation.
  const accentRef = useRef(hexToRgb(accent));

  useEffect(() => {
    accentRef.current = hexToRgb(accent);
  }, [accent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const globe = spherePoints();
    const rings = [ringPoints(1.42, 0.5), ringPoints(1.7, -0.9)];

    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let visible = true;
    const mouse = { x: 0, y: 0 }; // where the pointer is, -1..1
    const eased = { x: 0, y: 0 }; // smoothed copy so the globe glides

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Rotate around Y, then X, then apply perspective.
    const project = ([x, y, z], rotY, rotX, scale) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y1 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const perspective = CAMERA / (CAMERA + z2);
      return { x: width / 2 + x1 * scale * perspective, y: height / 2 + y1 * scale * perspective, depth: z2, perspective };
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const scale = Math.min(width, height) * 0.3;
      const rotY = time * 0.22 + eased.x * 0.7;
      const rotX = 0.28 + eased.y * 0.45;
      const [r, g, b] = accentRef.current;

      // Orbit rings
      rings.forEach((ring, index) => {
        ctx.beginPath();
        ring.forEach((point, i) => {
          const p = project(point, rotY * (index ? -0.6 : 0.8), rotX, scale);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${index ? 0.16 : 0.28})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Globe: points at the back are smaller and fainter than points at the front.
      for (let i = 0; i < globe.length; i += 1) {
        const p = project(globe[i], rotY, rotX, scale);
        const front = (1 - p.depth) / 2; // 0 = back, 1 = front
        const size = 0.5 + front * 1.7 * p.perspective;
        const usePlum = i % 3 === 0;
        ctx.fillStyle = usePlum
          ? `rgba(178, 96, 130, ${0.12 + front * 0.6})`
          : `rgba(${r}, ${g}, ${b}, ${0.1 + front * 0.75})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      eased.x += (mouse.x - eased.x) * 0.05;
      eased.y += (mouse.y - eased.y) * 0.05;
      time += 0.016;
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const onPointerMove = (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => {
      resize();
      if (reduceMotion) draw();
    };

    // Stop animating while the hero is scrolled out of view.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !reduceMotion) frame = requestAnimationFrame(tick);
    });

    resize();
    window.addEventListener('resize', onResize);
    if (reduceMotion) {
      draw();
    } else {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      observer.observe(canvas);
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
