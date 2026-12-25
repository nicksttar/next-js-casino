"use client";
import { useEffect, useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Rules from "../Rules";
import Result from "../Result";
import { playX, X_ODDS, X_TILES } from "../../lib/logic.mjs";
import { play } from "../../lib/sound";
import { ms, run, useRound } from "../../lib/useRound";

const PHRASES = ["Закроем микруху?", "Добрый дядя крутит", "Кропим рулетку", "Мало поставил", "В этот раз точно", "Тут уж точно", "Я видел сотку", "Дам тебе в долг", "Завтра поешь", "Ещё раз крутани", "Покушаешь потом"];
const N = X_TILES.length, COPIES = 9, LEN = N * COPIES;
const at = (n) => `translateX(${(-n / LEN) * 100}%)`;

export default function XPlay() {
  const { busy, result, round } = useRound("xplay");
  const strip = useRef(null), pin = useRef(null);
  const pos = useRef(N + 5.5), raf = useRef(0);
  const [past, setPast] = useState([]);
  const [land, setLand] = useState(null);
  const [phrase, setPhrase] = useState("");
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const start = (bet) => {
    const o = playX(bet);
    round(bet, o.win, async () => {
      setLand(null);
      setPhrase(PHRASES[Math.floor(Math.random() * PHRASES.length)]);
      const from = pos.current, to = N * (COPIES - 2) + o.tile + 0.5 + (Math.random() - 0.5) * 0.7;
      // щелчок и отклонение стрелки на каждой границе плиток
      let last = Math.floor(from);
      const watch = () => {
        const el = strip.current; if (!el) return;
        const x = new DOMMatrix(getComputedStyle(el).transform).m41, n = Math.floor((-x / el.offsetWidth) * LEN);
        if (n !== last) { last = n; play("tick"); pin.current?.animate([{ transform: "rotate(-16deg)" }, { transform: "none" }], { duration: 130, easing: "ease-out" }); }
        raf.current = requestAnimationFrame(watch);
      };
      raf.current = requestAnimationFrame(watch);
      await run(strip.current, [{ transform: at(from) }, { transform: at(to) }], { duration: ms(5200), easing: "cubic-bezier(.12,.62,.12,1)" });
      cancelAnimationFrame(raf.current);
      // незаметно возвращаем ленту в начало: рисунок повторяется
      pos.current = N + (to % N);
      if (strip.current) { strip.current.style.transform = at(pos.current); strip.current.getAnimations().forEach((a) => a.cancel()); }
      setLand(N + o.tile);
      setPast((p) => [o.mult, ...p].slice(0, 12));
    }, o.mult === 100 ? "Вот это занос!" : `Выпало x${o.mult}`);
  };
  return (
    <div className="board">
      <div className="stage x-stage">
        <div className="trail" aria-label="Прошлые результаты">{past.map((m, i) => <span key={past.length - i} className="xt" data-m={m}>x{m}</span>)}</div>
        <div className="x-window">
          <svg ref={pin} className="x-pin" viewBox="0 -3 24 37" aria-hidden="true"><path d="M12 34 2.500 13a10.500 10.500 0 1 1 19 0Z" /></svg>
          <div className="x-strip" ref={strip} style={{ transform: at(pos.current), "--len": LEN }}>
            {Array.from({ length: LEN }, (_, i) => <span key={i} className="xt" data-m={X_TILES[i % N]} data-land={land === i || undefined}>x{X_TILES[i % N]}</span>)}
          </div>
        </div>
        <Result result={result} idle={busy ? phrase : "Где остановится лента, на то и умножим"} />
      </div>
      <aside>
        <BetPanel label="Крутить ленту" onPlay={start} busy={busy} />
        <Rules>
          <table><tbody>{X_ODDS.map((o) => <tr key={o.mult}><td><span className="xt" data-m={o.mult}>x{o.mult}</span></td><td>{String(o.weight).replace(".", ",")}%</td></tr>)}</tbody></table>
          <p>Ставка умножается на выпавшее число. Плитки на ленте показывают порядок, а не шанс.</p></Rules>
      </aside>
    </div>
  );
}
