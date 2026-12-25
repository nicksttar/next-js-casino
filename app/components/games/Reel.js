"use client";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Sym } from "./Symbols";
import { play } from "../../lib/sound";
import { ms, run } from "../../lib/useRound";

/** Барабан. Лента реально едет вниз и чуть отпружинивает на остановке. */
const Reel = forwardRef(function Reel({ first, random, hit = [], fade }, ref) {
  const rows = first.length;
  // над видимыми символами лежит ещё один, чтобы при отскоке не было дырки
  const [strip, setStrip] = useState(() => ["", ...first]);
  const el = useRef(null);
  useImperativeHandle(ref, () => ({
    async spin(final, { length = 22, duration = 1200 } = {}) {
      const now = strip.slice(1, 1 + rows);
      const next = [random(), ...final, ...Array.from({ length }, random), ...now];
      flushSync(() => setStrip(next));
      const at = (n) => `translateY(${(-n / next.length) * 100}%)`;
      const d = ms(duration);
      setTimeout(() => play("stop"), d * 0.86);
      await run(el.current, [
        { transform: at(1 + rows + length), filter: "blur(0px)", easing: "cubic-bezier(.45,0,.85,.6)" },
        { transform: at(1 + rows + length * 0.8), filter: "blur(2px)", offset: 0.18, easing: "linear" },
        { transform: at(rows + length * 0.22), filter: "blur(2px)", offset: 0.6, easing: "cubic-bezier(.2,.6,.35,1)" },
        { transform: at(0.8), filter: "blur(0px)", offset: 0.88, easing: "cubic-bezier(.4,0,.4,1)" },
        { transform: at(1), filter: "blur(0px)" },
      ], { duration: d });
      const rest = next.slice(0, 1 + rows);
      flushSync(() => setStrip(rest));
      el.current?.getAnimations().forEach((a) => a.cancel());
    },
  }));
  return (
    <div className="reel" style={{ "--rows": rows }}>
      <div className="strip" ref={el} style={{ transform: `translateY(${-100 / strip.length}%)` }}>
        {strip.map((id, i) => (
          <div key={i} className="cell" data-hit={hit.includes(i - 1) || undefined} data-off={(fade && !hit.includes(i - 1)) || undefined}>{id && <Sym id={id} />}</div>
        ))}
      </div>
    </div>
  );
});
export default Reel;
