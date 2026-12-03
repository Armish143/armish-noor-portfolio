import { useRef } from 'react';

// Wraps its children in a card that tilts in 3D towards the mouse and shows a
// soft highlight where the pointer is. Movement is written straight to CSS
// variables, so React does not re-render on every mouse move.
export default function Tilt({ as: Tag = 'div', className = '', max = 9, children, ...rest }) {
  const ref = useRef(null);

  const onPointerMove = (event) => {
    const el = ref.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width; // 0..1
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty('--tilt-y', `${(x - 0.5) * 2 * max}deg`);
    el.style.setProperty('--tilt-x', `${(0.5 - y) * 2 * max}deg`);
    el.style.setProperty('--glow-x', `${x * 100}%`);
    el.style.setProperty('--glow-y', `${y * 100}%`);
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <Tag ref={ref} className={`tilt ${className}`} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} {...rest}>
      {children}
    </Tag>
  );
}
