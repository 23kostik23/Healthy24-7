import React, { useEffect, useState } from 'react';

// Глобальні стилі: анімації (200–400 мс), видимий фокус, режими розміру тексту.
const css = `
:root { --ease: cubic-bezier(.4, 0, .2, 1); --t: 250ms; }
button { transition: transform var(--t) var(--ease), background-color var(--t) var(--ease), box-shadow var(--t) var(--ease); }
button:not(:disabled):active { transform: scale(.97); }
button:focus-visible, input:focus-visible, select:focus-visible, a:focus-visible { outline: 3px solid #0369a1; outline-offset: 2px; }
html.fs-lg { font-size: 125%; }
html.fs-xl { font-size: 150%; }
@keyframes fade-in-down { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
.reviews-panel { animation: fade-in-down var(--t) var(--ease); }
@keyframes toast-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.toast { animation: toast-in var(--t) var(--ease); }
@keyframes draw-check { to { stroke-dashoffset: 0; } }
.check-draw { stroke-dasharray: 24; stroke-dashoffset: 24; animation: draw-check 350ms var(--ease) 150ms forwards; }
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
  .check-draw { stroke-dashoffset: 0; }
}
`;

const SIZES = [
  { id: '', label: 'Аа', title: 'Стандартний текст' },
  { id: 'fs-lg', label: 'Аа+', title: 'Збільшений текст' },
  { id: 'fs-xl', label: 'Аа++', title: 'Великий текст' }
];

export default function AccessibilityControls() {
  const [size, setSize] = useState(() => {
    try {
      return localStorage.getItem('textSize') || '';
    } catch (e) {
      return '';
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('fs-lg', 'fs-xl');
    if (size) root.classList.add(size);
    try {
      localStorage.setItem('textSize', size);
    } catch (e) {
      /* ігноруємо */
    }
  }, [size]);

  return (
    <>
      <style>{css}</style>
      <div className="fixed left-3 bottom-3 z-40 flex flex-col items-start gap-2">
        {open && (
          <div
            role="group"
            aria-label="Розмір тексту"
            className="reviews-panel flex gap-1 rounded-2xl bg-white border-2 border-slate-500 p-1 shadow-lg"
          >
            {SIZES.map((s) => (
              <button
                key={s.id || 'base'}
                type="button"
                title={s.title}
                aria-label={s.title}
                aria-pressed={size === s.id}
                onClick={() => setSize(s.id)}
                className={`min-h-11 min-w-11 px-3 rounded-xl font-bold text-base cursor-pointer ${
                  size === s.id ? 'bg-sky-700 text-white' : 'bg-white text-slate-900 hover:bg-slate-100'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-label="Налаштування розміру тексту"
          onClick={() => setOpen((v) => !v)}
          className="min-h-12 min-w-12 rounded-full bg-sky-700 hover:bg-sky-800 text-white font-bold text-base shadow-lg cursor-pointer"
        >
          Аа
        </button>
      </div>
    </>
  );
}
