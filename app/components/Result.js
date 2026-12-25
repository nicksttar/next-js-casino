"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { money } from "../lib/store";
import { calm } from "../lib/useRound";

/** Итог раунда под игровым полем */
export default function Result({ result, idle }) {
  const r = result;
  const kind = !r ? "idle" : r.win > r.bet ? "up" : r.win === r.bet && r.win ? "even" : r.win ? "part" : "down";
  return (
    <div className="result" data-kind={kind} role="status">
      {!r ? <span>{idle}</span> : (
        <span key={kind + r.win}>{r.win > 0 && <b className="num">{kind === "up" ? "+" : ""}{money(r.win)}</b>} {r.text}</span>)}
      {r && r.win >= r.bet * 10 && r.bet > 0 && <Confetti />}
    </div>
  );
}

export function Confetti() {
  const ref = useRef(null);
  useEffect(() => {
    if (calm()) return;
    const c = ref.current, x = c.getContext("2d"), W = (c.width = innerWidth), H = (c.height = innerHeight);
    const colors = ["#e5383b", "#ffc531", "#12a150", "#2f6bff", "#ff7a2f"];
    const bits = Array.from({ length: 160 }, (_, i) => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.45, vx: (Math.random() - 0.5) * 17, vy: -7 - Math.random() * 13,
      r: Math.random() * 6, w: 0.1 + Math.random() * 0.25, s: 6 + Math.random() * 7, c: colors[i % 5],
    }));
    let id, last = performance.now(), age = 0;
    const step = (now) => {
      const k = Math.min(3, (now - last) / 16.7); last = now; age += k;
      x.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.vy += 0.38 * k; b.vx *= 0.985 ** k; b.x += b.vx * k; b.y += b.vy * k; b.r += b.w * k;
        x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.scale(1, Math.cos(b.r * 1.7)); x.fillStyle = b.c;
        x.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66); x.restore();
      }
      if (age < 200) id = requestAnimationFrame(step); else x.clearRect(0, 0, W, H);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, []);
  return createPortal(<canvas ref={ref} className="confetti" aria-hidden="true" />, document.body);
}
