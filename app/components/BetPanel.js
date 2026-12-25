"use client";
import { useEffect, useRef } from "react";
import { cents } from "../lib/logic.mjs";
import { get, money, refill, set, START, useStore, visible } from "../lib/store";

const clean = (n) => Math.max(1, cents(Math.min(n || 0, Math.max(1, visible()))));

/**
 * Ставка и главная кнопка, общие для всех игр.
 * free: раунд бесплатный, ставка заморожена.
 * action: другая кнопка вместо «Играть», например «Забрать». Можно передать список кнопок.
 * extra: дополнительный флажок рядом с «Быстрая анимация».
 */
export default function BetPanel({ label, onPlay, busy, free, action, note, extra, children }) {
  const s = useStore(), cash = visible(s), bet = s.bet;
  const poor = s.ready && !free && !busy && !action && cash < Math.min(bet, 10);
  const short = !free && bet > cash;
  const go = useRef(null);
  const press = () => {
    if (Array.isArray(action)) return;
    if (action) return action.off || action.run();
    if (busy || short) return;
    onPlay(free ? free.bet : get().bet);
  };
  useEffect(() => { go.current = press; });
  // Пробел запускает раунд с любого места страницы
  useEffect(() => {
    const key = (e) => {
      if (e.code !== "Space" || e.repeat || e.target.closest("input,button,a,select,dialog,[role=dialog]")) return;
      e.preventDefault(); go.current();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  const off = busy || !!free || !!action;
  return (
    <div className="bet">
      <label htmlFor="bet">Ставка</label>
      <div className="bet-row">
        <input id="bet" type="number" inputMode="decimal" min="1" step="1" disabled={off} value={(free ? free.bet : bet) || ""}
          onChange={(e) => set({ bet: Math.max(0, cents(+e.target.value || 0)) })} onBlur={() => set({ bet: clean(get().bet) })} />
        <button type="button" disabled={off} onClick={() => set({ bet: clean(Math.floor(bet / 2)) })} aria-label="Ставка вдвое меньше">½</button>
        <button type="button" disabled={off} onClick={() => set({ bet: clean(bet * 2) })} aria-label="Ставка вдвое больше">x2</button>
        <button type="button" disabled={off} onClick={() => set({ bet: clean(cash) })}>Всё</button>
      </div>
      <div className="chips">{[10, 50, 100, 500].map((n) => (
        <button key={n} type="button" disabled={off || n > cash} aria-pressed={bet === n} onClick={() => set({ bet: n })}>{n}</button>))}</div>
      {children}
      {poor
        ? <button type="button" className="go" onClick={() => { refill(); set({ bet: 50 }); }}>Взять ещё {money(START)}</button>
        : Array.isArray(action)
        ? <div className="acts">{action.map((a) => <button key={a.label} type="button" className={a.main ? "go" : "soft"} disabled={a.off} onClick={a.run}>{a.label}</button>)}</div>
        : <button type="button" className="go" disabled={action ? !!action.off : (busy || short || (!free && bet < 1))} onClick={press}>{action ? action.label : label}</button>}
      <p className="hint" role="status">{poor ? "Деньги кончились. Бери ещё, они игровые." : short && !busy && !action ? "Ставка больше баланса. Уменьши её." : note || ""}</p>
      <div className="checks"><label className="check"><input type="checkbox" checked={s.fast} onChange={(e) => set({ fast: e.target.checked })} />Быстрая анимация</label>{extra}</div>
    </div>
  );
}
