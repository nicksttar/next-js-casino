"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Rules from "../Rules";
import Result from "../Result";
import { C_SPEED, cents, crashAt, makeCrash } from "../../lib/logic.mjs";
import { finish, money, take } from "../../lib/store";
import { play } from "../../lib/sound";
import { jingle, useLeave } from "../../lib/useRound";

const PLANE = "M24 0 4 6-8 24h-7l6-18-13 1-6 7h-5l4-14-4-14h5l6 7 13 1-6-18h7L4-6Z";
const show = (m) => "x" + m.toFixed(2);

export default function Crash() {
  const canvas = useRef(null), readout = useRef(null), raf = useRef(0);
  const g = useRef(null); // текущий полёт
  const [phase, setPhase] = useState("idle"); // idle, fly, cashed, crashed
  const [result, setResult] = useState(null);
  const [auto, setAuto] = useState("");
  const [past, setPast] = useState([]);
  const [worth, setWorth] = useState(0);

  const draw = useCallback((sec, state, away = 0) => {
    const c = canvas.current; if (!c) return;
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const x = c.getContext("2d"), css = getComputedStyle(c);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const pad = 28, right = W - 74, top = 96;
    const T = Math.max(8, sec), top1 = Math.max(1.4, Math.exp(C_SPEED * sec) - 1);
    const X = (t) => pad + (t / T) * (right - pad), Y = (t) => H - pad - ((Math.exp(C_SPEED * t) - 1) / top1) * (H - pad - top);
    // разметка едет вместе со временем
    x.strokeStyle = css.getPropertyValue("--line"); x.lineWidth = 1; x.beginPath();
    const stepT = T > 40 ? 10 : T > 16 ? 5 : 2;
    for (let t = 0; t <= T * 1.15; t += stepT) { x.moveTo(X(t), H - pad); x.lineTo(X(t), H - pad + 7); }
    x.moveTo(pad, H - pad); x.lineTo(W - pad, H - pad); x.stroke();
    const color = css.getPropertyValue(state === "crashed" ? "--dim" : "--g");
    if (sec > 0) {
      x.beginPath(); x.moveTo(X(0), Y(0));
      for (let i = 1; i <= 80; i++) x.lineTo(X((sec * i) / 80), Y((sec * i) / 80));
      x.strokeStyle = color; x.lineWidth = 5; x.lineCap = x.lineJoin = "round"; x.stroke();
      x.lineTo(X(sec), H - pad); x.lineTo(X(0), H - pad); x.closePath(); x.globalAlpha = 0.13; x.fillStyle = color; x.fill(); x.globalAlpha = 1;
    }
    const px = X(sec) + away * W * 0.9, py = Y(sec) - away * H * 0.9 + (away || !sec ? 0 : Math.sin(sec * 5) * 2);
    const slope = sec ? Math.atan2(Y(Math.max(0, sec - 0.15)) - Y(sec), X(sec) - X(Math.max(0, sec - 0.15))) : 0;
    x.save(); x.translate(px, py); x.rotate(-slope); x.scale(1.15, 1.15); x.fillStyle = css.getPropertyValue("--ink"); x.fill(new Path2D(PLANE)); x.restore();
  }, []);

  const end = useCallback((won) => {
    const f = g.current; if (!f || f.done) return;
    f.done = true; f.won = won;
    const win = cents(f.bet * won);
    finish("aviator", f.bet, win);
    if (!f.gone) {
      setPhase(won ? "cashed" : "crashed");
      setResult({ win, bet: f.bet, text: won ? `Забрал на ${show(won)}, улетел бы на ${show(f.crash)}` : `Улетел на ${show(f.crash)}` });
      setPast((p) => [f.crash, ...p].slice(0, 10));
      if (won) jingle(win, f.bet); else play("crash");
    }
  }, []);

  useEffect(() => {
    draw(0, "idle");
    const ro = new ResizeObserver(() => { if (!g.current || g.current.still) draw(g.current?.sec ?? 0, g.current?.won ? "cashed" : g.current ? "crashed" : "idle", g.current ? 1 : 0); });
    ro.observe(canvas.current);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, [draw]);
  // ушёл со страницы посреди полёта: забираем по текущему множителю
  useLeave(() => {
    const f = g.current;
    if (f && !f.done) { f.gone = true; const m = crashAt((performance.now() - f.t0) / 1000); end(m < f.crash ? m : 0); }
  });

  const start = (bet) => {
    if (g.current && !g.current.done) return;
    if (!take(bet)) return;
    const goal = parseFloat(auto.replace(",", "."));
    const f = (g.current = { bet, crash: makeCrash(), t0: performance.now(), auto: goal > 1 ? cents(goal) : 0, sec: 0 });
    setResult(null); setPhase("fly"); setWorth(bet);
    let shown = 0;
    const step = (now) => {
      let m = crashAt(Math.max(0, now - f.t0) / 1000);
      if (f.auto && f.auto <= f.crash && m >= f.auto) end((m = f.auto));
      else if (m >= f.crash) { m = f.crash; end(0); }
      f.sec = f.done ? Math.log(f.won || f.crash) / C_SPEED : (now - f.t0) / 1000;
      if (readout.current) readout.current.textContent = show(m);
      if (now - shown > 90) { shown = now; setWorth(cents(f.bet * m)); }
      if (!f.done) { draw(f.sec, "fly"); raf.current = requestAnimationFrame(step); return; }
      const t1 = now, leave = (t) => {
        const k = Math.min(1, Math.max(0, (t - t1) / 700));
        draw(f.sec, f.won ? "cashed" : "crashed", k * k);
        if (k < 1) raf.current = requestAnimationFrame(leave); else f.still = true;
      };
      raf.current = requestAnimationFrame(leave);
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(step);
  };
  const cash = () => {
    const f = g.current; if (!f || f.done) return;
    const m = crashAt((performance.now() - f.t0) / 1000);
    end(f.auto && f.auto <= f.crash && m >= f.auto ? f.auto : m < f.crash ? m : 0);
  };
  const flying = phase === "fly";
  return (
    <div className="board">
      <div className="stage crash-stage" data-phase={phase}>
        <div className="trail" aria-label="Прошлые полёты">{past.map((m, i) => <span key={past.length - i} className="pill num" data-hi={m >= 2 || undefined}>{show(m)}</span>)}</div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="readout num" ref={readout}>x1.00</div>
        <Result result={result} idle={flying ? "Забирай, пока летит" : "Множитель растёт, пока самолёт не улетел"} />
      </div>
      <aside>
        <BetPanel label="Взлететь" onPlay={start} busy={flying} action={flying ? { label: `Забрать ${money(worth)}`, run: cash } : null}>
          <div className="auto"><label htmlFor="auto">Забрать самому на</label>
          <input id="auto" inputMode="decimal" placeholder="x2" value={auto} disabled={flying} onChange={(e) => setAuto(e.target.value.replace(/[^\d.,]/g, ""))} /></div>
        </BetPanel>
        <Rules>
          <p>Ставка растёт вместе с множителем. Нажми «Забрать», пока самолёт на экране. Не успел, ставка сгорела.</p>
          <p>До x2 долетает примерно каждый второй рейс, до x10 каждый десятый. Быстрая анимация на полёт не влияет.</p></Rules>
      </aside>
    </div>
  );
}
