"use client";
import { useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Rules from "../Rules";
import Result from "../Result";
import Reel from "./Reel";
import { Sym } from "./Symbols";
import { playSlot, S_SYMBOLS, S_TWO_CHERRIES, slotSymbol } from "../../lib/logic.mjs";
import { useRound } from "../../lib/useRound";

const FIRST = ["seven", "seven", "seven"];

export default function Slot777() {
  const { busy, result, round } = useRound("triple7");
  const reels = useRef([]);
  const [hit, setHit] = useState([]);
  const [tease, setTease] = useState(false);

  const start = (bet) => {
    const o = playSlot(bet);
    const near = o.row[0] === o.row[1]; // две одинаковые: третий барабан тянет интригу
    round(bet, o.win, async () => {
      setHit([]);
      const spins = o.row.map((s, i) => {
        const last = i === 2 && near;
        const p = reels.current[i].spin([slotSymbol(), s, slotSymbol()], { length: last ? 46 : 18 + i * 8, duration: last ? 3300 : 1100 + i * 380 });
        if (i === 1 && near) p.then(() => setTease(true));
        return p;
      });
      await Promise.all(spins);
      setTease(false); setHit(o.hit);
    }, o.mult === 777 ? "Джекпот! Три семёрки" : o.win ? `Выплата x${o.mult}` : "Мимо");
  };
  return (
    <div className="board">
      <div className="stage slot-stage">
        <div className="machine three" data-tease={tease || undefined}>
          {[0, 1, 2].map((i) => (
            <Reel key={i} ref={(r) => { reels.current[i] = r; }} first={["cherry", FIRST[i], "bell"]} random={slotSymbol}
              hit={hit.includes(i) ? [1] : []} fade={!busy && hit.length > 0} />))}
          <span className="payline" />
        </div>
        <Result result={result} idle="Собери три одинаковых в ряд" />
      </div>
      <aside>
        <BetPanel label="Крутить" onPlay={start} busy={busy} />
        <Rules>
          <table className="pays"><tbody>
            {S_SYMBOLS.map((s) => <tr key={s.id}><td><Sym id={s.id} /><Sym id={s.id} /><Sym id={s.id} /></td><td>x{s.pay}</td></tr>)}
            <tr><td><Sym id="cherry" /><Sym id="cherry" /></td><td>x{S_TWO_CHERRIES}</td></tr>
          </tbody></table>
          <p>Считается средний ряд. Две вишни могут стоять в любом месте.</p></Rules>
      </aside>
    </div>
  );
}
