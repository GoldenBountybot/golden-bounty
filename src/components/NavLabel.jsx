import React, { useEffect, useRef } from 'react';

// One bottom-bar label. It measures itself against the tap zone and shrinks
// until the text is narrower than the cell, so a short label stays large and a
// long one still fits, whatever the language or the screen width.
const MAX_SIZE = 11.5;
const MIN_SIZE = 4.5;

export default function NavLabel({ text }) {
  const boxRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const fit = () => {
      const box = boxRef.current;
      const el = textRef.current;
      if (!box || !el) return;
      const avail = box.clientWidth;
      if (!avail) return;

      el.style.transform = 'none';
      let size = MAX_SIZE;
      el.style.fontSize = `${size}px`;
      let guard = 0;
      while (el.offsetWidth > avail && size > MIN_SIZE && guard < 40) {
        size -= 0.25;
        el.style.fontSize = `${size}px`;
        guard += 1;
      }
      if (el.offsetWidth > avail) {
        el.style.transform = `scaleX(${avail / el.offsetWidth})`;
      }
    };

    fit();
    const observer = new ResizeObserver(fit);
    if (boxRef.current) observer.observe(boxRef.current);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, [text]);

  return (
    <span ref={boxRef} className="nav-label-box" aria-hidden="true">
      <span ref={textRef} className="nav-label">{text}</span>
    </span>
  );
}
