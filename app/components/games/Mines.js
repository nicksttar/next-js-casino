"use client";
import { useState } from "react";
import BetPanel from "../BetPanel";
import Choice from "../Choice";
import Rules from "../Rules";
import Result from "../Result";
import { Sym } from "./Symbols";
import { M_CELLS, M_COUNTS, makeMines, minesMult } from "../../lib/logic.mjs";
import { money } from "../../lib/store";
import { useClimb } from "../../lib/useClimb";

export default function Mines() {
  const g = useClimb("mines", minesMult), r = g.round;
  const [bombs, setBombs] = useState(3);
  const steps = g.on ? r.steps : 0, from = Math.max(0, Math.min(steps - 1, M_CELLS - bombs - 5));
  return (
    <div className="board">
      <div className="stage">
        <div className="steps">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="pill num" data-now={(g.on && from + n === steps) || undefined}>x{minesMult(bombs, from + n)}</span>)}</div>
        <div className="mines" key={r ? r.field.join("") : "new"}>{Array.from({ length: M_CELLS }, (_, i) => {
          const open = r?.open.includes(i), show = open || r?.over;
          return (
            <button key={i} type="button" className="cellb" data-on={show || undefined} data-late={(show && !open) || undefined} data-boom={r?.boom === i || undefined}
              disabled={!g.on || open} onClick={() => g.step(i, r.field[i], (n) => n === M_CELLS - r.bombs)}
              aria-label={show ? (r.field[i] ? "Мина" : "Кристалл") : `Клетка ${i + 1}`}>
              {show && <Sym id={r.field[i] ? "bomb" : "gem"} />}
            </button>);
        })}</div>
        <Result result={g.result} idle={g.on ? "Открывай клетки. Забрать можно в любой момент" : "Сделай ставку, и поле откроется"} />
      </div>
      <aside>
        <BetPanel label="Начать" onPlay={(bet) => g.begin(bet, bombs, makeMines(bombs))}
          action={g.on ? { label: steps ? `Забрать ${money(g.worth)}` : "Открой клетку", run: g.cash, off: !steps } : null}>
          <Choice label="Сколько мин" value={bombs} onChange={setBombs} options={M_COUNTS.map((n) => [n, n])} off={g.on} />
        </BetPanel>
        <Rules>
          <p>Под каждой клеткой кристалл или мина. Каждый кристалл поднимает множитель, мина сжигает ставку.</p>
          <p>Мины расставлены до первого хода и не двигаются.</p></Rules>
      </aside>
    </div>
  );
}
