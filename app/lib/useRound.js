"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { get, reveal, settle } from "./store";
import { play } from "./sound";

export const calm = () => get().fast || matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Длительность с учётом быстрого режима */
export const ms = (n) => (calm() ? Math.min(n, 60 + n * 0.12) : n);
export const wait = (n) => new Promise((r) => setTimeout(r, n));
/** Анимация, которая не роняет игру, если её прервали */
export const run = (el, frames, opt) =>
  el ? el.animate(frames, { fill: "forwards", ...opt }).finished.catch(() => {}) : Promise.resolve();

export function jingle(win, bet) {
  play(win >= bet * 10 ? "big" : win > bet ? "win" : win ? "knock" : "lose");
}

/** Вызывается, если игрок ушёл или обновил страницу посреди раунда */
export function useLeave(fn) {
  const f = useRef(fn);
  useEffect(() => { f.current = fn; });
  useEffect(() => {
    const go = () => f.current();
    addEventListener("pagehide", go);
    return () => { removeEventListener("pagehide", go); go(); };
  }, []);
}

/** Общий ход раунда: ставка, анимация, выплата, результат */
export function useRound(game) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const lock = useRef(false), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; reveal(); }; }, []);

  const round = useCallback(async (bet, win, animate, text) => {
    if (lock.current || !settle(game, bet, win)) return false;
    lock.current = true; setBusy(true); setResult(null);
    await animate();
    lock.current = false;
    if (!alive.current) return false;
    reveal(); setResult({ win, bet, text }); setBusy(false); jingle(win, bet);
    return true;
  }, [game]);
  return { busy, result, setResult, round, alive };
}
