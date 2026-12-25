"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Rules from "../Rules";
import Result from "../Result";
import { playScratch, SC_ODDS } from "../../lib/logic.mjs";
import { play } from "../../lib/sound";
import { ms, useRound } from "../../lib/useRound";

export default function Scratch() {
  const { busy, result, round } = useRound("scratch");
  const canvas = useRef(null), done = useRef(null), last = useRef(null), seen = useRef(new Set()), tick = useRef(0);
  const [cells, setCells] = useState(null);
  const [hit, setHit] = useState(0);

  const cover = useCallback(() => {
    const c = canvas.current; if (!c) return;
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const x = c.getContext("2d"); x.scale(dpr, dpr);
    x.fillStyle = "#b9bbc2"; x.fillRect(0, 0, W, H);
    // косая штриховка, как защитный слой на билете
    x.strokeStyle = "#c9cbd1"; x.lineWidth = 7;
    for (let i = -H; i < W; i += 22) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); }
    c.style.opacity = 1; seen.current = new Set(); last.current = null;
  }, []);
  useEffect(() => { cover(); }, [cover]);

  const open = useCallback(async () => {
    const f = done.current; if (!f) return;
    done.current = null;
    await canvas.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms(350) }).finished.catch(() => {});
    if (canvas.current) canvas.current.style.opacity = 0;
    f();
  }, []);
  const rub = (e) => {
    if (!done.current || (e.pointerType === "mouse" && !e.buttons)) { last.current = null; return; }
    const c = canvas.current, b = c.getBoundingClientRect(), x = c.getContext("2d");
    const p = [e.clientX - b.left, e.clientY - b.top], from = last.current || p, w = b.width * 0.13;
    x.globalCompositeOperation = "destination-out"; x.lineWidth = w; x.lineCap = "round";
    x.beginPath(); x.moveTo(...from); x.lineTo(p[0] + 0.01, p[1]); x.stroke(); last.current = p;
    // билет поделён на сетку 12x12: когда стёрто больше половины, открываем остальное
    const n = Math.max(1, Math.ceil(Math.hypot(p[0] - from[0], p[1] - from[1]) / 8));
    for (let i = 0; i <= n; i++) seen.current.add(`${Math.floor(((from[0] + ((p[0] - from[0]) * i) / n) / b.width) * 12)}-${Math.floor(((from[1] + ((p[1] - from[1]) * i) / n) / b.height) * 12)}`);
    if (e.timeStamp - tick.current > 70) { tick.current = e.timeStamp; play("tick"); }
    if (seen.current.size > 62) open();
  };
  const start = (bet) => {
    const o = playScratch(bet);
    round(bet, o.win, async () => {
      setHit(0); cover(); setCells(o.cells);
      await new Promise((r) => { done.current = r; });
      setHit(o.mult);
    }, o.win ? `Три по x${o.mult}` : "Тройки нет, попробуй ещё билет");
  };
  return (
    <div className="board">
      <div className="stage">
        <div className="ticket" data-live={busy || undefined}>
          <div className="ticket-grid">{(cells || Array(9).fill(null)).map((m, i) => <span key={i} className="num" data-hit={(hit > 0 && hit === m) || undefined}>{m ? `x${m}` : ""}</span>)}</div>
          <canvas ref={canvas} aria-hidden="true" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = null; rub(e); }} onPointerMove={rub} onPointerUp={() => { last.current = null; }} />
        </div>
        <Result result={result} idle={busy ? "Три одинаковых множителя, и он твой" : "Купи билет и сотри защитный слой"} />
      </div>
      <aside>
        <BetPanel label="Купить билет" onPlay={start} busy={busy} action={busy ? { label: "Стереть всё", run: open } : null} />
        <Rules>
          <table><tbody>{SC_ODDS.filter((o) => o.mult).map((o) => <tr key={o.mult}><td>Три по x{o.mult}</td><td>{String(o.weight).replace(".", ",")}%</td></tr>)}</tbody></table>
          <p>Стирай мышкой или пальцем. Билет выигрывает, если на нём три одинаковых множителя.</p></Rules>
      </aside>
    </div>
  );
}
