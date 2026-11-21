// A styled dropdown instead of the browser's <select>: a button and a list that opens upward
// (it sits at the bottom of the panel). Keyboard: arrows, Home/End, Enter/Space, Escape.
import { useEffect, useRef, useState } from 'react';

export interface PickerItem {
  id: string;
  label: string;
}

export function Picker({
  value,
  items,
  onChange,
  label
}: {
  value: string;
  items: PickerItem[];
  onChange: (id: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const current = items.find((i) => i.id === value) ?? items[0];

  // Close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const show = () => {
    setActive(
      Math.max(
        0,
        items.findIndex((i) => i.id === value)
      )
    );
    setOpen(true);
    requestAnimationFrame(() => list.current?.focus());
  };
  const pick = (i: number) => {
    setOpen(false);
    button.current?.focus();
    if (items[i] && items[i].id !== value) onChange(items[i].id);
  };
  const onListKey = (e: React.KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowUp: active - 1,
      Home: 0,
      End: items.length - 1
    };
    if (e.key in moves) setActive(Math.min(items.length - 1, Math.max(0, moves[e.key])));
    else if (e.key === 'Enter' || e.key === ' ') pick(active);
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      if (e.key === 'Escape') button.current?.focus();
      return;
    } else return;
    e.preventDefault();
  };

  return (
    <div className="picker" ref={root} data-value={current?.id}>
      <button
        ref={button}
        type="button"
        className="picker-btn"
        aria-label={`${label}: ${current?.label ?? ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            show();
          }
        }}
      >
        <span>{current?.label}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path
            d="M2 6.5L5 3.5l3 3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          className="picker-list"
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          aria-activedescendant={`pick-${active}`}
          onKeyDown={onListKey}
        >
          {items.map((item, i) => (
            <li
              key={item.id}
              id={`pick-${i}`}
              role="option"
              aria-selected={item.id === value}
              className={i === active ? 'active' : undefined}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              {item.label}
              {item.id === value && (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path
                    d="M2.5 6.2l2.3 2.3 4.7-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
