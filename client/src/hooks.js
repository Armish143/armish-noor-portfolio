import { useEffect, useMemo, useState } from 'react';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fades elements with a data-reveal attribute into view as they scroll on screen.
// Pass a value that changes when new content is rendered so it re-scans the page.
export function useReveal(dependency) {
  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]:not(.in)');
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [dependency]);
}

// Types and deletes each word in turn: "MERN Stack Developer|" -> "React Developer|" ...
export function useTyping(words, { typeMs = 70, deleteMs = 35, holdMs = 1600 } = {}) {
  const list = useMemo(() => (words?.length ? words : ['']), [words]);
  const [state, setState] = useState({ word: 0, length: 0, deleting: false });

  useEffect(() => {
    if (prefersReducedMotion() || list.length === 1) return undefined;
    const full = list[state.word % list.length];
    let delay = state.deleting ? deleteMs : typeMs;
    if (!state.deleting && state.length === full.length) delay = holdMs;

    const timer = setTimeout(() => {
      setState((s) => {
        if (!s.deleting && s.length < full.length) return { ...s, length: s.length + 1 };
        if (!s.deleting) return { ...s, deleting: true };
        if (s.length > 0) return { ...s, length: s.length - 1 };
        return { word: (s.word + 1) % list.length, length: 0, deleting: false };
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [state, list, typeMs, deleteMs, holdMs]);

  if (list.length === 1) return list[0];
  const current = list[state.word % list.length];
  // With reduced motion the first word is shown whole and never changes.
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? list[0] : current.slice(0, state.length);
}

// Tracks which section is on screen so the nav can highlight it.
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(',');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    key.split(',').forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [key]);

  return active;
}
