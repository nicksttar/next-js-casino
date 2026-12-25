"use client";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Sym } from "./Symbols";
import { P_BOOKS, P_COLS, P_ROWS } from "../../lib/logic.mjs";
import { money } from "../../lib/store";
import { play } from "../../lib/sound";
import { ms, run } from "../../lib/useRound";

// Картинка до первого вращения. Одинаковая на сервере и в браузере, поэтому без случайности.
const FIRST = ["eye ankh queen scarab king", "ace pharaoh eye queen ankh", "king scarab orb ace eye", "queen anubis ankh pharaoh ace", "scarab king ace eye queen", "ankh queen scarab anubis king"]
  .map((col, c) => col.split(" ").map((id, r) => ({ k: `s${c}${r}`, id, x: 10 })));
const flat = (grid) => grid.flatMap((col, c) => col.map((cell, r) => ({ ...cell, c, r })));

export const Orb = ({ x }) => <span className="orb num" data-tier={x >= 100 ? 4 : x >= 25 ? 3 : x >= 8 ? 2 : 1} data-long={x > 99 || undefined}>x{x}</span>;

/** Поле 6x5, где плитки падают, сгорают и осыпаются */
const Cascade = forwardRef(function Cascade(_, ref) {
  const [cells, setCells] = useState(() => flat(FIRST));
  const [hit, setHit] = useState(null);       // какие символы сейчас горят
  const [notes, setNotes] = useState([]);     // суммы над полем
  const live = useRef(cells), els = useRef(new Map());
  const put = (list) => { live.current = list; flushSync(() => setCells(list)); };
  const el = (c) => els.current.get(c.k);
  const settle = () => live.current.forEach((c) => el(c)?.getAnimations().forEach((a) => a.cancel()));
  const land = (from, d, delay) => [[
    { transform: `translateY(${from * 100}%)`, easing: "cubic-bezier(.45,.05,.75,.6)" },
    { transform: "translateY(0)", offset: 0.68, easing: "ease-out" },
    { transform: "translateY(-7%)", offset: 0.82, easing: "ease-in" },
    { transform: "translateY(0)" },
  ], { duration: d, delay, fill: "both" }];

  useImperativeHandle(ref, () => ({
    /** Старое поле осыпается, новое падает столбец за столбцом */
    async drop(grid) {
      await Promise.all(live.current.map((c) => run(el(c), [{ transform: "none" }, { transform: `translateY(${(P_ROWS + 1) * 100}%)` }],
        { duration: ms(260), delay: ms(c.c * 35 + (P_ROWS - 1 - c.r) * 12), easing: "cubic-bezier(.5,0,.9,.6)" })));
      put(flat(grid));
      let books = 0, extra = 0;
      const wait = grid.map((col) => {
        if (books >= P_BOOKS - 1) extra += 650; // не хватает одной книги: тянем интригу
        if (col.some((c) => c.id === "book")) books++;
        return extra;
      });
      await Promise.all(live.current.map(async (c) => {
        const delay = ms(c.c * 95 + wait[c.c] + (P_ROWS - 1 - c.r) * 32);
        await run(el(c), ...land(-(P_ROWS + 1.2), ms(430), delay));
        if (c.r === 0) play("stop");
        if (c.id === "book") play("orb");
      }));
      settle();
    },
    /** Выигравшие символы вспыхивают и сгорают */
    async burst(wins) {
      const ids = new Set(wins.map((w) => w.id));
      setHit(ids);
      setNotes(wins.map((w) => {
        const own = live.current.filter((c) => c.id === w.id);
        return { key: own[0].k, sum: w.win, n: w.n, id: w.id, x: own.reduce((a, c) => a + c.c, 0) / own.length, y: own.reduce((a, c) => a + c.r, 0) / own.length };
      }));
      await Promise.all(live.current.filter((c) => ids.has(c.id)).map((c) => run(el(c), [
        { transform: "none", opacity: 1 }, { transform: "scale(1.12) rotate(-4deg)", offset: 0.22 }, { transform: "scale(1.06) rotate(3deg)", offset: 0.45 },
        { transform: "scale(1.12)", opacity: 1, offset: 0.72, easing: "ease-in" }, { transform: "scale(0) rotate(50deg)", opacity: 0 },
      ], { duration: ms(820), delay: ms(c.c * 18) })));
      setHit(null); setNotes([]);
    },
    /** Оставшиеся плитки падают в пустоты, сверху сыплются новые */
    async fall(grid) {
      const was = new Map(live.current.map((c) => [c.k, c.r]));
      const fresh = grid.map((col) => col.filter((c) => !was.has(c.k)).length);
      put(flat(grid));
      settle();
      await Promise.all(live.current.map((c) => {
        const from = was.has(c.k) ? was.get(c.k) - c.r : -fresh[c.c] - 0.6;
        if (!from) return null;
        return run(el(c), ...land(from, ms(330 + Math.abs(from) * 45), ms(c.c * 26 + (P_ROWS - 1 - c.r) * 16)));
      }));
      play("stop"); settle();
    },
    async cheer(id) {
      await Promise.all(live.current.filter((c) => c.id === id).map((c, i) => run(el(c), [
        { transform: "none" }, { transform: "scale(1.3) rotate(-8deg)" }, { transform: "scale(1.15) rotate(8deg)" }, { transform: "scale(1.3)" }, { transform: "none" },
      ], { duration: ms(1100), delay: ms(i * 90), easing: "ease-in-out" })));
      settle();
    },
    orbs: () => live.current.filter((c) => c.id === "orb").map((c) => ({ x: c.x, el: el(c) })).filter((o) => o.el),
  }));

  return (
    <div className="cascade" style={{ "--cols": P_COLS, "--rows": P_ROWS }}>
      {cells.map((c) => (
        <div key={c.k} className="spot" style={{ transform: `translate(${c.c * 100}%, ${c.r * 100}%)` }}>
          <div className="fall" ref={(n) => { if (n) els.current.set(c.k, n); else els.current.delete(c.k); }}>
            <div className="gem" data-id={c.id} data-hit={hit?.has(c.id) || undefined} data-off={(hit && !hit.has(c.id) && c.id !== "orb") || undefined}>{c.id === "orb" ? <Orb x={c.x} /> : <Sym id={c.id} />}</div>
          </div>
        </div>))}
      {notes.map((n) => <span key={n.key} className="note num" style={{ left: `${((n.x + 0.5) / P_COLS) * 100}%`, top: `${((n.y + 0.5) / P_ROWS) * 100}%` }}>{money(n.sum)}</span>)}
    </div>
  );
});
export default Cascade;
