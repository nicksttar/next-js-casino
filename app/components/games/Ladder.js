"use client";
import { useState } from "react";
import BetPanel from "../BetPanel";
import Choice from "../Choice";
import Rules from "../Rules";
import Result from "../Result";
import { Sym } from "./Symbols";
import { ladderMult, LD_COLS, LD_COUNTS, LD_ROWS, makeLadder } from "../../lib/logic.mjs";
import { money } from "../../lib/store";
import { useClimb } from "../../lib/useClimb";

export default function Ladder() {
  const g = useClimb("ladder", ladderMult), r = g.round;
  const [bombs, setBombs] = useState(1);
  return (
    <div className="board">
      <div className="stage">
        <div className="ladder" key={r ? r.field.flat().join("") : "new"}>{Array.from({ length: LD_ROWS }, (_, k) => LD_ROWS - 1 - k).map((row) => {
          const now = g.on && row === r.steps, past = r && row < r.steps;
          return (
            <div key={row} className="rung" data-now={now || undefined} data-past={past || undefined}>
              <span className="num">x{ladderMult(r && !r.over ? r.bombs : bombs, row + 1)}</span>
              {Array.from({ length: LD_COLS }, (_, c) => {
                const id = `${row}-${c}`, open = r?.open.includes(id), show = open || r?.over, bomb = r?.field[row][c];
                return (
                  <button key={c} type="button" className="cellb" data-on={show || undefined} data-late={(show && !open) || undefined} data-boom={r?.boom === id || undefined}
                    disabled={!now} onClick={() => g.step(id, bomb, (n) => n === LD_ROWS)} aria-label={show ? (bomb ? "Мина" : "Свободно") : `Ряд ${row + 1}, плитка ${c + 1}`}>
                    {show && (bomb ? <Sym id="bomb" /> : open ? <Sym id="star" /> : null)}
                  </button>);
              })}
            </div>);
        })}</div>
        <Result result={g.result} idle={g.on ? "Выбери плитку в подсвеченном ряду" : "Поднимайся по одной плитке за ход"} />
      </div>
      <aside>
        <BetPanel label="Начать подъём" onPlay={(bet) => g.begin(bet, bombs, makeLadder(bombs))}
          action={g.on ? { label: r.steps ? `Забрать ${money(g.worth)}` : "Выбери плитку", run: g.cash, off: !r.steps } : null}>
          <Choice label="Мин в каждом ряду" value={bombs} onChange={setBombs} options={LD_COUNTS.map((n) => [n, n])} off={g.on} />
        </BetPanel>
        <Rules>
          <p>В каждом ряду пять плиток, под некоторыми мины. Прошёл ряд, множитель вырос. Наступил на мину, ставка сгорела.</p>
          <p>Забрать выигрыш можно после любого ряда.</p></Rules>
      </aside>
    </div>
  );
}
