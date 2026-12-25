"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Money from "../Money";
import Rules from "../Rules";
import Result, { Confetti } from "../Result";
import Cascade, { Orb } from "./Cascade";
import { Sym } from "./Symbols";
import { cents, P_BOOKS, P_BOOKS_AGAIN, P_BUY, P_FREE, P_FREE_AGAIN, P_MAX, P_SYMBOLS, playPharaoh } from "../../lib/logic.mjs";
import { get, money, set, useStore, visible } from "../../lib/store";
import { jingle, ms, run, useRound, wait } from "../../lib/useRound";
import { play } from "../../lib/sound";
import { useMusic } from "../../lib/music";

const NAMES = { pharaoh: "Фараон", anubis: "Анубис", ankh: "Анкх", scarab: "Скарабей", eye: "Око", ace: "Туз", king: "Король", queen: "Дама" };
/** Честно говорим, сколько не хватило */
function near(grid) {
  const n = Math.max(...P_SYMBOLS.map((x) => grid.flat().filter((c) => c.id === x.id).length));
  return n === 7 ? "Почти: семь одинаковых, а нужно восемь" : `Мимо, одинаковых максимум ${n}`;
}
const BETS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

export default function Pharaoh() {
  const { busy, result, setResult, round, alive } = useRound("pharaoh");
  const s = useStore(), { ready } = s, cash = visible(s);
  const board = useRef(null), stage = useRef(null), meter = useRef(null);
  const [hud, setHud] = useState({ win: 0, mult: 0, left: 0, won: 0 });
  const [bonus, setBonus] = useState(false);   // идёт бонус: ночь на поле и общий множитель
  const [auto, setAuto] = useState(false);
  const [banner, setBanner] = useState(null);  // { kind: start | again | end, ... }
  const [shop, setShop] = useState(null);      // ставка в окне покупки
  const free = s.free;
  useMusic(bonus ? "gods" : "tomb");

  // Недоигранный бонус из прошлого визита: показываем, где остановились
  useEffect(() => {
    const f = get().free;
    if (!ready || !f) return;
    if (!(f.left > 0)) return set({ free: null });
    setBonus(true); setHud({ win: 0, mult: f.total || 0, left: f.left, won: f.won || 0 });
  }, [ready]);

  /** Множитель прыгает с поля на счётчик */
  const flyOrbs = async (from) => {
    let mult = from;
    for (const { el, x } of board.current.orbs()) {
      if (!alive.current) return mult;
      const a = el.getBoundingClientRect(), b = meter.current.getBoundingClientRect(), base = stage.current.getBoundingClientRect();
      const ghost = el.cloneNode(true);
      Object.assign(ghost.style, { position: "absolute", zIndex: 4, left: `${a.left - base.left}px`, top: `${a.top - base.top}px`, width: `${a.width}px`, height: `${a.height}px`, pointerEvents: "none" });
      stage.current.append(ghost); el.style.visibility = "hidden";
      const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
      play("orb");
      await run(ghost, [
        { transform: "none", easing: "ease-out" },
        { transform: "scale(1.45)", offset: 0.35, easing: "cubic-bezier(.5,0,.8,.5)" },
        { transform: `translate(${dx}px, ${dy}px) scale(.35)`, opacity: 0.6 },
      ], { duration: ms(620) });
      ghost.remove();
      mult += x;
      const now = mult; setHud((h) => ({ ...h, mult: now }));
      play("knock");
      run(meter.current, [{ transform: "scale(1.35)" }, { transform: "none" }], { duration: 260, easing: "ease-out", fill: "none" });
    }
    return mult;
  };

  /** Одно вращение. mode: base, free, buy */
  const spin = async (bet, mode) => {
    const f = mode === "free" ? get().free : null;
    const cost = f ? 0 : mode === "buy" ? cents(bet * P_BUY) : bet;
    if (cost > visible()) return null;
    const total = f?.total || 0;
    const o = playPharaoh(bet, { free: !!f, total, buy: mode === "buy" });
    // бонус сохраняем до анимации, чтобы он пережил перезагрузку
    if (f) set({ free: { ...f, left: f.left - 1 + (o.bonus ? P_FREE_AGAIN : 0), total: o.total, won: cents((f.won || 0) + o.win) } });
    else if (o.bonus) set({ free: { bet, left: P_FREE, total: 0, won: 0, paid: cost } });

    const text = o.bonus && !f ? "Книги открыли бонус" : o.used > 1 ? `${money(o.base)} и множитель x${o.used}` : o.steps.length > 2 ? `Каскадов подряд: ${o.steps.length - 1}` : o.win ? "Есть совпадение" : near(o.steps[0].grid);
    const ok = await round(cost, o.win, async () => {
      setHud((h) => ({ ...h, win: 0, mult: f ? total : 0, left: f ? f.left - 1 : 0 }));
      await board.current.drop(o.steps[0].grid);
      let sum = 0;
      for (let i = 0; i < o.steps.length - 1 && alive.current; i++) {
        sum = cents(sum + o.steps[i].wins.reduce((a, w) => a + w.win, 0));
        const now = sum; setHud((h) => ({ ...h, win: now }));
        play("pop" + Math.min(i, 4));
        await board.current.burst(o.steps[i].wins);
        if (alive.current) await board.current.fall(o.steps[i + 1].grid);
      }
      if (!alive.current) return;
      if (o.added) {
        await wait(ms(200));
        await flyOrbs(f ? total : 0);
        if (!alive.current) return;
        await wait(ms(250));
        setHud((h) => ({ ...h, win: cents(o.win - o.scatter) }));
        play("win");
        await wait(ms(650));
      }
      if (o.bonus) { play("big"); await board.current.cheer("book"); }
      if (o.win) setHud((h) => ({ ...h, win: o.win }));
      await wait(ms(150));
    }, text);
    return ok ? o : null;
  };

  /** Бонус крутится сам до последнего вращения */
  const freeRun = async () => {
    setAuto(true);
    while (alive.current && get().free?.left > 0) {
      const o = await spin(get().free.bet, "free");
      if (!o) return;
      const f = get().free;
      setHud((h) => ({ ...h, won: f.won, left: f.left }));
      if (o.bonus) { setBanner({ kind: "again" }); await wait(ms(1500)); if (alive.current) setBanner(null); }
      await wait(ms(o.win ? 900 : 350));
    }
    if (!alive.current) return;
    const f = get().free;
    set({ free: null });
    setBanner({ kind: "end", won: f.won, paid: f.paid || f.bet, total: f.total });
    jingle(f.won, f.paid || f.bet);
  };
  const enter = async () => {
    await wait(ms(500));
    if (!alive.current) return;
    setBonus(true); setHud({ win: 0, mult: 0, left: P_FREE, won: 0 }); setBanner({ kind: "start" }); play("big");
    await wait(ms(2300));
    if (!alive.current) return;
    setBanner(null);
    await freeRun();
  };
  const start = async (bet, mode = "base") => {
    if (get().free) return freeRun();
    setAuto(true);
    const o = await spin(bet, mode);
    if (!alive.current) return;
    if (o?.bonus) return enter();
    setAuto(false);
  };
  const close = () => {
    const b = banner;
    setBanner(null); setBonus(false); setAuto(false);
    setHud({ win: 0, mult: 0, left: 0, won: 0 });
    setResult({ win: b.won, bet: b.paid, text: "за весь бонус" });
  };
  const openShop = () => {
    const can = BETS.filter((b) => b * P_BUY <= cash), want = can.filter((b) => b <= s.bet);
    setShop(want.at(-1) ?? can[0]);
  };
  const buy = () => { const b = shop; setShop(null); set({ bet: b }); start(b, "buy"); };

  const off = busy || auto || !!banner || shop !== null;
  return (
    <div className="board">
      <div className="stage ph-stage" ref={stage} data-bonus={bonus || undefined}>
        <div className="hud">
          <div><span>{bonus ? "Осталось" : "Нужно"}</span><b className="num">{bonus ? hud.left : "8+"}</b></div>
          <div className="hud-x" data-on={hud.mult > 0 || undefined}><span>{bonus ? "Общий множитель" : "Множитель"}</span><b className="num" ref={meter}>x{hud.mult || 1}</b></div>
          <div><span>{bonus ? "Выиграно" : "За вращение"}</span><b><Money value={bonus ? hud.won : hud.win} /></b></div>
        </div>
        <Cascade ref={board} />
        {bonus
          ? <div className="result" data-kind={hud.win ? "up" : "idle"}>{hud.win > 0 ? <b><Money value={hud.win} /></b> : <span>{auto ? "Множители копятся до конца бонуса" : "Бонус ждёт, продолжай"}</span>}</div>
          : <Result result={result} idle={busy ? "" : "Восемь одинаковых где угодно, и они сгорают"} />}
        {shop !== null && <Shop bet={shop} setBet={setShop} cash={cash} buy={buy} close={() => setShop(null)} />}
        {banner && <Banner {...banner} close={close} />}
      </div>
      <aside>
        <BetPanel label={free && ready && !auto ? `Доиграть бонус, ещё ${free.left}` : "Крутить"} onPlay={(b) => start(b)} busy={off} free={free}
          extra={<label className="check"><input type="checkbox" checked={s.music} onChange={(e) => set({ music: e.target.checked, ...(e.target.checked && { sound: true }) })} />Музыка</label>}>
          <button type="button" className="buy" disabled={off || !!free || cash < P_BUY} onClick={openShop}>
            <Sym id="book" /><span><b>Купить бонус</b>{cash < P_BUY && ready ? `Нужно хотя бы ${money(P_BUY)}` : `${P_FREE} вращений, иксы копятся`}</span>
          </button>
        </BetPanel>
        <Rules>
          <table className="pays"><thead><tr><th>Сколько</th><th>8–9</th><th>10–11</th><th>12+</th></tr></thead>
            <tbody>{P_SYMBOLS.map((x) => <tr key={x.id}><td><Sym id={x.id} />{NAMES[x.id]}</td>{x.pay.map((p, i) => <td key={i}>x{p}</td>)}</tr>)}</tbody></table>
          <p>Место не важно, главное количество. Выигравшие символы сгорают, сверху падают новые, и так пока есть совпадения.</p>
          <p>Диски с иксами складываются и умножают выигрыш вращения.</p>
          <p>{P_BOOKS} книги запускают бонус: {P_FREE} вращений крутятся сами. Каждый сыгравший икс прибавляется к общему множителю и остаётся до конца. Общий множитель применяется, когда в выигрышном вращении выпал новый икс. {P_BOOKS_AGAIN} книги в бонусе добавляют ещё {P_FREE_AGAIN} вращений.</p>
          <p>Бонус можно купить за {P_BUY} ставок. В среднем он возвращает около 95% цены, но чаще меньше, а изредка намного больше. Предел за одно вращение: x{P_MAX}.</p></Rules>
      </aside>
    </div>
  );
}

function useDialog(close) {
  const box = useRef(null);
  useEffect(() => { box.current?.focus(); }, []);
  const onKeyDown = useCallback((e) => { if (e.key === "Escape") close?.(); }, [close]);
  return { ref: box, tabIndex: -1, role: "dialog", onKeyDown };
}

function Shop({ bet, setBet, cash, buy, close }) {
  const d = useDialog(close), i = BETS.indexOf(bet), price = bet * P_BUY, next = BETS[i + 1];
  return (
    <div className="over" {...d} aria-label="Купить бонус">
      <div className="over-books">{[0, 1, 2, 3].map((n) => <Sym key={n} id="book" />)}</div>
      <h2>Купить бонус</h2>
      <p>{P_FREE} вращений крутятся сами, множители копятся до конца.</p>
      <div className="stepper">
        <button type="button" disabled={i <= 0} onClick={() => setBet(BETS[i - 1])} aria-label="Ставка меньше">−</button>
        <span>Ставка <b className="num">{money(bet)}</b></span>
        <button type="button" disabled={!next || next * P_BUY > cash} onClick={() => setBet(next)} aria-label="Ставка больше">+</button>
      </div>
      <div className="over-acts">
        <button type="button" className="go" onClick={buy}>Купить за {money(price)}</button>
        <button type="button" className="soft" onClick={close}>Не сейчас</button>
      </div>
      <p className="hint">Останется {money(cents(cash - price))}</p>
    </div>
  );
}

function Banner({ kind, won, paid, total, close }) {
  const d = useDialog();
  const [sum, setSum] = useState(0);
  useEffect(() => { if (kind === "end") setSum(won); }, [kind, won]);
  if (kind !== "end") return (
    <div className="over" data-short={kind === "again" || undefined} role="status">
      <div className="over-books">{Array.from({ length: kind === "again" ? P_BOOKS_AGAIN : P_BOOKS }, (_, n) => <Sym key={n} id="book" />)}</div>
      <h2 className="over-big num">{kind === "again" ? `+${P_FREE_AGAIN}` : P_FREE}</h2>
      <p>{kind === "again" ? "Ещё вращения" : "Бесплатных вращений. Дальше всё крутится само"}</p>
    </div>
  );
  const x = cents(won / paid);
  return (
    <div className="over" {...d} aria-label="Бонус закончился">
      <p>{x >= 3 ? "Вот это занос!" : won > paid ? "Бонус в плюс" : "Бонус закончился"}</p>
      <h2 className="over-big"><Money value={sum} /></h2>
      <div className="over-orb"><Orb x={Math.max(1, total)} /><span>общий множитель в конце</span></div>
      <button type="button" className="go" onClick={close}>Дальше</button>
      {won >= paid * 3 && <Confetti />}
    </div>
  );
}
