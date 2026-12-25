"use client";
import { useRef, useState } from "react";
import { cents } from "./logic.mjs";
import { finish, take } from "./store";
import { play } from "./sound";
import { jingle, useLeave } from "./useRound";

/** Общий ход «Мин» и «Лесенки»: шаг за шагом растёт множитель, в любой момент можно забрать */
export function useClimb(game, multOf) {
  const live = useRef(null);
  const [round, setRound] = useState(null); // { bet, bombs, field, steps, open, over }
  const [result, setResult] = useState(null);
  const put = (r) => { live.current = r; setRound(r); };

  const begin = (bet, bombs, field) => {
    if ((live.current && !live.current.over) || !take(bet)) return;
    setResult(null); put({ bet, bombs, field, steps: 0, open: [], over: false });
  };
  const close = (r, win, text) => {
    finish(game, r.bet, win); put({ ...r, over: true });
    setResult({ win, bet: r.bet, text });
    if (win) jingle(win, r.bet); else play("crash");
  };
  /** cell: что открыли. last: дальше идти некуда */
  const step = (cell, bomb, last) => {
    const r = live.current;
    if (!r || r.over || r.open.includes(cell)) return;
    const next = { ...r, open: [...r.open, cell], steps: r.steps + (bomb ? 0 : 1) };
    if (bomb) return close({ ...next, boom: cell }, 0, "Мина");
    play("knock");
    if (last(next.steps)) return close(next, cents(r.bet * multOf(r.bombs, next.steps)), "Прошёл до конца!");
    put(next);
  };
  const cash = () => {
    const r = live.current;
    if (!r || r.over || !r.steps) return;
    const m = multOf(r.bombs, r.steps);
    close(r, cents(r.bet * m), `Забрал на x${m}`);
  };
  // Ушёл посреди раунда: забираем текущее, а без единого хода возвращаем ставку
  useLeave(() => {
    const r = live.current;
    if (r && !r.over) { live.current = { ...r, over: true }; finish(game, r.bet, cents(r.bet * multOf(r.bombs, r.steps))); }
  });
  const on = !!round && !round.over;
  return { round, on, result, begin, step, cash, worth: on ? cents(round.bet * multOf(round.bombs, round.steps)) : 0 };
}
