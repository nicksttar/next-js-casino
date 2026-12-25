"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Rules from "../Rules";
import Result from "../Result";
import { PL_ROWS, playPlinko, plinkoSlots } from "../../lib/logic.mjs";
import { reveal, settle } from "../../lib/store";
import { play } from "../../lib/sound";
import { calm, jingle } from "../../lib/useRound";
import Choice from "../Choice";

const RISK = [["low", "Спокойно"], ["mid", "Средне"], ["high", "Дерзко"]];
const MAX = 8;

export default function Plinko() {
  const canvas = useRef(null), slots = useRef([]), raf = useRef(0);
  const balls = useRef([]), glow = useRef({});
  const [risk, setRisk] = useState("mid");
  const [count, setCount] = useState(0);
  const [result, setResult] = useState(null);
  const table = plinkoSlots(risk);

  const frame = useCallback((now) => {
    const c = canvas.current; if (!c) return;
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const x = c.getContext("2d"), css = getComputedStyle(c);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const gap = W / (PL_ROWS + 1), top = gap * 0.9, rowH = (H - top) / PL_ROWS, r = gap * 0.24;
    const peg = (row, i) => [W / 2 + (i - (row + 2) / 2) * gap, top + row * rowH];
    const ink = css.getPropertyValue("--ink"), color = css.getPropertyValue("--g");
    let live = false;
    for (let row = 0; row < PL_ROWS; row++) for (let i = 0; i < row + 3; i++) {
      const [px, py] = peg(row, i), k = Math.max(0, 1 - (now - (glow.current[row + "-" + i] || -1e9)) / 350);
      if (k > 0) live = true;
      x.fillStyle = k > 0 ? color : ink; x.globalAlpha = k > 0 ? 1 : 0.3;
      x.beginPath(); x.arc(px, py, gap * 0.085 * (1 + k * 1.1), 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    for (const b of balls.current) {
      const t = Math.max(0, now - b.t0) / b.step, seg = Math.floor(t), k = t - seg;
      // seg 0: падение на первый колышек, дальше прыжок с ряда на ряд
      const rights = (n) => b.path.slice(0, n).reduce((a, v) => a + v, 0);
      const spot = (n) => [W / 2 + (rights(n) - n / 2) * gap, top + n * rowH - r - gap * 0.085];
      if (seg !== b.seg && seg <= PL_ROWS) {
        b.seg = seg;
        if (seg >= 1) { glow.current[`${seg - 1}-${rights(seg - 1) + 1}`] = now; play("tick"); }
      }
      if (seg > PL_ROWS) { if (!b.done) { b.done = true; b.land(); } continue; }
      let bx, by;
      if (seg === 0) { bx = W / 2 + b.wob * (1 - k); by = -r + (spot(0)[1] + r) * k * k; }
      else {
        const [x0, y0] = spot(seg - 1), [x1, y1] = seg === PL_ROWS ? [spot(seg)[0], H + r] : spot(seg);
        bx = x0 + (x1 - x0) * k;
        by = y0 + (y1 - y0) * k * k - Math.sin(Math.PI * k) * rowH * 0.42 * (1 - k * 0.5);
      }
      x.fillStyle = color; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill();
      x.fillStyle = "rgb(255 255 255 / .45)"; x.beginPath(); x.arc(bx - r * 0.3, by - r * 0.35, r * 0.28, 0, 7); x.fill();
    }
    balls.current = balls.current.filter((b) => !b.done);
    raf.current = live || balls.current.length ? requestAnimationFrame(frame) : 0;
  }, []);

  useEffect(() => {
    const redraw = () => { if (!raf.current) raf.current = requestAnimationFrame(frame); };
    const ro = new ResizeObserver(redraw), mo = new MutationObserver(redraw);
    ro.observe(canvas.current); mo.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => { ro.disconnect(); mo.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; balls.current = []; reveal(); };
  }, [frame]);

  const start = (bet) => {
    if (balls.current.length >= MAX) return;
    const o = playPlinko(bet, risk);
    if (!settle("plinko", bet, o.win)) return;
    setCount((n) => n + 1);
    balls.current.push({
      path: o.path, t0: performance.now(), step: calm() ? 55 : 215, seg: -1, wob: (Math.random() - 0.5) * 16,
      land() {
        reveal(o.win); setCount((n) => n - 1);
        setResult({ win: o.win, bet, text: `Лунка x${o.mult}` });
        jingle(o.win, bet);
        slots.current[o.slot]?.animate([{ transform: "none" }, { transform: "translateY(35%)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
      },
    });
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  };
  return (
    <div className="board">
      <div className="stage plinko-stage">
        <div className="plinko">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="slots">{table.map((m, i) => {
            const far = Math.abs(i - 6);
            return <span key={i} ref={(el) => { slots.current[i] = el; }} className="num" style={{ "--k": `${20 + far * 13}%` }} data-far={far > 3 || undefined}>{m}</span>;
          })}</div>
        </div>
        <Result result={result} idle="Можно кидать несколько шариков подряд" />
      </div>
      <aside>
        <BetPanel label="Кинуть шарик" onPlay={start} busy={count >= MAX}>
          <Choice label="Риск" value={risk} onChange={setRisk} options={RISK} off={count > 0} />
        </BetPanel>
        <Rules>
          <p>На каждом колышке шарик с равным шансом уходит влево или вправо. Ставка умножается на число в лунке.</p>
          <p>Чем выше риск, тем дороже края и дешевле середина. Крайняя лунка выпадает примерно раз в 2000 бросков.</p></Rules>
      </aside>
    </div>
  );
}
