"use client";
import { useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Rules from "../Rules";
import Result from "../Result";
import { playDice } from "../../lib/logic.mjs";
import { play } from "../../lib/sound";
import { ms, run, useRound, wait } from "../../lib/useRound";

const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
// Как повернуть куб, чтобы нужная грань смотрела на игрока
const TURN = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
const TILT = "rotateX(-24deg) rotateY(-28deg)";
const pose = (v, x = 0, y = 0) => `${TILT} rotateX(${TURN[v][0] + x}deg) rotateY(${TURN[v][1] + y}deg)`;

/** Кубик с настоящими шестью гранями */
export function Die({ value, dark, idle, flyRef, cubeRef, shadeRef }) {
  return (
    <div className="die" data-dark={dark || undefined} data-idle={idle || undefined}>
      <span className="die-shade" ref={shadeRef} />
      <div className="die-fly" ref={flyRef}>
        <div className="die-cube" ref={cubeRef} style={{ transform: pose(value) }}>
          {[1, 2, 3, 4, 5, 6].map((f) => (
            <div key={f} className={`face f${f}`}>{PIPS[f].map((p) => <i key={p} style={{ gridArea: `${Math.ceil(p / 3)} / ${((p - 1) % 3) + 1}` }} />)}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

const EASE = "cubic-bezier(.2,.6,.3,1)";
function toss(d, from, to, side, delay) {
  const dur = ms(1150), opt = { duration: dur, delay: ms(delay) };
  const spin = [360 * (2 + (delay % 2)), 720];
  for (const at of [0.5, 0.75, 0.92]) setTimeout(() => play("knock"), ms(delay) + dur * at);
  return Promise.all([
    // полёт: дуга и три затухающих отскока
    run(d.fly, [
      { transform: `translate(${side * 150}%, 170%)`, easing: "cubic-bezier(.2,.7,.5,1)" },
      { transform: `translate(${side * 75}%, -95%)`, offset: 0.26, easing: "cubic-bezier(.5,0,.8,.4)" },
      { transform: `translate(${side * 28}%, 0)`, offset: 0.5, easing: "cubic-bezier(.2,.6,.5,1)" },
      { transform: `translate(${side * 12}%, -32%)`, offset: 0.63, easing: "cubic-bezier(.5,0,.8,.4)" },
      { transform: `translate(${side * 4}%, 0)`, offset: 0.76, easing: "cubic-bezier(.2,.6,.5,1)" },
      { transform: `translate(${side}%, -8%)`, offset: 0.84, easing: "cubic-bezier(.5,0,.8,.4)" },
      { transform: "translate(0, 0)" },
    ], { ...opt, fill: "both" }),
    run(d.cube, [{ transform: pose(from, -spin[0], side * spin[1]) }, { transform: pose(to) }], { ...opt, easing: EASE }),
    run(d.shade, [
      { opacity: 0, transform: `translateX(${side * 150}%) scale(.4)` },
      { opacity: 0.25, transform: `translateX(${side * 75}%) scale(.5)`, offset: 0.26 },
      { opacity: 1, transform: `translateX(${side * 28}%) scale(1)`, offset: 0.5 },
      { opacity: 0.6, transform: `translateX(${side * 12}%) scale(.8)`, offset: 0.63 },
      { opacity: 1, transform: "none" },
    ], { ...opt, fill: "both" }),
  ]);
}

export default function Dice() {
  const { busy, result, round } = useRound("dice-duel");
  const [v, setV] = useState({ you: [6, 4], dealer: [3, 5] });
  const [sum, setSum] = useState({});
  const d = useRef([{}, {}, {}, {}]).current;
  const grab = (i, k) => (el) => { d[i][k] = el; };

  const start = (bet) => {
    const o = playDice(bet);
    const text = o.win ? (o.double ? "Победа с дублем, платим втройне" : "Твоя сумма больше") : o.a === o.b ? "Поровну, ставка уходит дилеру" : "У дилера больше";
    round(bet, o.win, async () => {
      setSum({});
      await Promise.all([toss(d[0], v.you[0], o.you[0], -1, 0), toss(d[1], v.you[1], o.you[1], -1, 130)]);
      setSum({ you: o.a });
      await wait(ms(220));
      await Promise.all([toss(d[2], v.dealer[0], o.dealer[0], 1, 0), toss(d[3], v.dealer[1], o.dealer[1], 1, 130)]);
      setSum({ you: o.a, dealer: o.b });
      setV({ you: o.you, dealer: o.dealer });
      await wait(ms(200));
    }, text);
  };

  const side = (who, first, dark) => (
    <div className="side" data-lead={!busy && result && (who === "you") === (result.win > 0) ? "" : undefined}>
      <div className="pair">{[0, 1].map((i) => (
        <Die key={i} value={v[who][i]} dark={dark} flyRef={grab(first + i, "fly")} cubeRef={grab(first + i, "cube")} shadeRef={grab(first + i, "shade")} />))}</div>
      <div className="side-name">{who === "you" ? "Ты" : "Дилер"}<b className="num">{sum[who] ?? ""}</b></div>
    </div>
  );
  return (
    <div className="board">
      <div className="stage dice-stage">
        {side("you", 0, false)}{side("dealer", 2, true)}
        <Result result={result} idle="Набери больше, чем дилер" />
      </div>
      <aside>
        <BetPanel label="Бросить кости" onPlay={start} busy={busy} />
        <Rules>
          <table><tbody>
            <tr><td>Твоя сумма больше</td><td>x2</td></tr>
            <tr><td>Больше, и у тебя дубль</td><td>x3</td></tr>
            <tr><td>Поровну или меньше</td><td>0</td></tr>
          </tbody></table></Rules>
      </aside>
    </div>
  );
}
