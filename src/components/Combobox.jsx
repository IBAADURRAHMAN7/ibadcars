import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// Text input with a filtered suggestion list. Any typed value is accepted,
// so makes and models missing from the catalog can still be entered.
export default function Combobox({ label, value, onChange, options, placeholder, required, loading, hint }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef(null);
  const list = useRef(null);

  const filtered = useMemo(() => {
    const q = String(value || '').trim().toLowerCase();
    if (!q) return options.slice(0, 60);
    const starts = [];
    const contains = [];
    for (const o of options) {
      const l = o.toLowerCase();
      if (l === q) continue;
      if (l.startsWith(q)) starts.push(o);
      else if (l.includes(q)) contains.push(o);
    }
    return [...starts, ...contains].slice(0, 60);
  }, [options, value]);

  useEffect(() => {
    const onDoc = (e) => !wrap.current?.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, []);

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (o) => {
    onChange(o);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && open && filtered[active]) {
      e.preventDefault();
      choose(filtered[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showList = open && filtered.length > 0;
  return (
    <div className="field combobox" ref={wrap}>
      <label htmlFor={id}>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      <input
        id={id}
        role="combobox"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {(hint || loading) && <p className="field__hint">{loading ? 'Looking up models…' : hint}</p>}
      <AnimatePresence>
        {showList && (
          <motion.ul
            id={`${id}-list`}
            ref={list}
            role="listbox"
            className="combobox__list"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {filtered.map((o, i) => (
              <li
                key={o}
                role="option"
                aria-selected={i === active}
                className={i === active ? 'is-active' : ''}
                onPointerDown={(e) => {
                  e.preventDefault();
                  choose(o);
                }}
                onPointerEnter={() => setActive(i)}
              >
                {o}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
