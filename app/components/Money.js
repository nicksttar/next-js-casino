"use client";
import { useEffect, useRef, useState } from "react";
import { cents, } from "../lib/logic.mjs";
import { money } from "../lib/store";

/** Число плавно докручивается до нового значения */
export default function Money({ value, live = true }) {
  const [shown, setShown] = useState(value);
  const cur = useRef(value);
  useEffect(() => {
    const from = cur.current, t0 = performance.now();
    if (from === value) return;
    if (!live) { cur.current = value; setShown(value); return; }
    let id;
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 600)), e = 1 - (1 - k) ** 3;
      cur.current = k === 1 ? value : Math.round(from + (value - from) * e);
      setShown(cents(cur.current));
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value, live]);
  return <span className="num">{money(shown)}</span>;
}
