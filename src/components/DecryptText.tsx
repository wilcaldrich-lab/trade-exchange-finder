"use client";

import { useLayoutEffect, useRef } from "react";

const GLYPHS = "01<>/\\|[]{}#$%&*+=?ABCDEFXYZ";

/**
 * Headline that "decrypts" into place. The real text is always in the markup
 * (search engines, screen readers, and no-JS visitors see it). While the effect
 * runs, an aria-hidden overlay scrambles on top of an invisible copy of the real
 * text, so the box never changes size. Reduced motion skips the effect.
 */
export function DecryptText({ text, className = "" }: { text: string; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const overlay = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const host = root.current;
    const layer = overlay.current;
    if (!host || !layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const total = text.length;
    const start = performance.now();
    const duration = Math.min(1900, 700 + total * 28);
    let frame = 0;
    host.dataset.decrypt = "run";

    const render = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const settled = Math.floor(progress * total);
      let out = "";
      for (let i = 0; i < total; i += 1) {
        const ch = text[i];
        if (i < settled || ch === " ") out += ch;
        else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      layer.textContent = out;
      if (progress < 1) frame = requestAnimationFrame(render);
      else delete host.dataset.decrypt;
    };
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      delete host.dataset.decrypt;
    };
  }, [text]);

  return (
    <span ref={root} className={`decrypt ${className}`}>
      <span className="decrypt-real">{text}</span>
      <span ref={overlay} className="decrypt-overlay" aria-hidden="true" />
    </span>
  );
}
