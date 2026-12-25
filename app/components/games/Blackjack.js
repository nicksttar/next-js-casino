"use client";
import { useRef, useState } from "react";
import BetPanel from "../BetPanel";
import Rules from "../Rules";
import Result from "../Result";
import { Card } from "./Card";
import { canSplit, cents, handPay, handValue, isBlackjack, makeShoe } from "../../lib/logic.mjs";
import { finish, take, useStore, visible } from "../../lib/store";
import { play } from "../../lib/sound";
import { jingle, ms, useLeave, wait } from "../../lib/useRound";

const bust = (h) => handValue(h.cards).sum > 21;

export default function Blackjack() {
  const s = useStore(), cash = visible(s);
  const live = useRef(null), gone = useRef(false);
  const [t, setT] = useState(null); // { shoe, dealer, hands, at, split, shown, wait, over }
  const [result, setResult] = useState(null);
  const put = (n) => { live.current = n; if (!gone.current) setT(n); return n; };
  const pause = (n) => wait(ms(n));

  /** Дилер добирает карты и раунд закрывается */
  const payout = (r) => {
    const bet = cents(r.hands.reduce((a, h) => a + h.bet, 0));
    const win = cents(r.hands.reduce((a, h) => a + handPay(h.cards, r.dealer, h.bet, !r.split), 0));
    live.current = { ...r, over: true, shown: true };
    finish("blackjack", bet, win);
    return { bet, win };
  };
  const dealerTurn = async (r) => {
    r = put({ ...r, at: -1, shown: true, wait: true }); play("knock"); await pause(650);
    const need = r.hands.some((h) => !bust(h)) && !(!r.split && isBlackjack(r.hands[0].cards));
    while (!gone.current && need && handValue(r.dealer).sum < 17) {
      r = put({ ...r, dealer: [...r.dealer, r.shoe.pop()] }); play("tick"); await pause(650);
    }
    if (gone.current) return;
    const { bet, win } = payout(r); setT(live.current);
    const d = handValue(r.dealer).sum, p = handValue(r.hands[0].cards).sum;
    const text = r.split ? (win > bet ? "Две руки вышли в плюс" : win === bet ? "Две руки вышли в ноль" : "Две руки вышли в минус")
      : isBlackjack(r.hands[0].cards) ? (win > bet ? "Блэкджек! Выплата 3 к 2" : "У обоих блэкджек, ставка вернулась")
      : p > 21 ? `Перебор, ${p}` : d > 21 ? `У дилера перебор, ${d}` : win > bet ? `${p} против ${d}` : win ? "Ничья, ставка вернулась" : isBlackjack(r.dealer) ? "У дилера блэкджек" : `${p} против ${d}`;
    setResult({ win, bet, text }); jingle(win, bet);
  };
  /** Переход к следующей руке или к дилеру */
  const next = async (r) => {
    let at = r.at;
    while (at < r.hands.length && (r.hands[at].stand || handValue(r.hands[at].cards).sum >= 21)) at++;
    if (at < r.hands.length) return put({ ...r, at, wait: false });
    put({ ...r, wait: true }); await pause(450);
    if (!gone.current) return dealerTurn(r);
  };

  const start = async (bet) => {
    if ((live.current && !live.current.over) || !take(bet)) return;
    gone.current = false; setResult(null);
    const shoe = makeShoe();
    let r = put({ id: Date.now(), shoe, dealer: [], hands: [{ cards: [], bet }], at: 0, split: false, shown: false, wait: true, over: false });
    for (let i = 0; i < 4; i++) {
      r = put(i % 2 ? { ...r, dealer: [...r.dealer, shoe.pop()] } : { ...r, hands: [{ ...r.hands[0], cards: [...r.hands[0].cards, shoe.pop()] }] });
      play("tick"); await pause(330);
      if (gone.current) return;
    }
    if (isBlackjack(r.hands[0].cards) || isBlackjack(r.dealer)) { await pause(300); if (!gone.current) dealerTurn(r); return; }
    next(r);
  };
  const change = (fn) => {
    const r = live.current;
    if (!r || r.over || r.wait) return;
    play("tick"); next({ ...r, wait: true, hands: r.hands.map((h, i) => (i === r.at ? fn(h, r) : h)) });
  };
  const hit = () => change((h, r) => ({ ...h, cards: [...h.cards, r.shoe.pop()] }));
  const stand = () => change((h) => ({ ...h, stand: true }));
  const double = () => {
    const r = live.current;
    if (r.wait || !take(r.hands[r.at].bet)) return;
    change((h) => ({ cards: [...h.cards, r.shoe.pop()], bet: h.bet * 2, stand: true }));
  };
  const split = () => {
    const r = live.current, h = r.hands[0];
    if (r.wait || !take(h.bet)) return;
    play("tick");
    next({ ...r, split: true, wait: true, hands: h.cards.map((c) => ({ bet: h.bet, cards: [c, r.shoe.pop()] })) });
  };
  // Ушёл посреди раздачи: дилер доигрывает против того, что на руках
  useLeave(() => {
    let r = live.current; gone.current = true;
    if (!r || r.over) return;
    const hands = r.hands.map((h) => ({ ...h, cards: [...h.cards] })), dealer = [...r.dealer];
    while (hands[0].cards.length < 2) hands[0].cards.push(r.shoe.pop());
    while (dealer.length < 2 || handValue(dealer).sum < 17) dealer.push(r.shoe.pop());
    payout({ ...r, hands, dealer });
  });

  const on = !!t && !t.over, h = on && t.at >= 0 ? t.hands[t.at] : null, off = !h || t.wait;
  const dealerSum = t?.dealer.length ? handValue(t.shown ? t.dealer : t.dealer.slice(0, 1)).sum : "";
  const acts = on ? [
    { label: "Ещё", main: true, run: hit, off }, { label: "Хватит", main: true, run: stand, off },
    { label: "Удвоить", run: double, off: off || h.cards.length !== 2 || cash < h.bet },
    { label: "Разделить", run: split, off: off || t.split || !canSplit(h.cards) || cash < h.bet },
  ] : null;
  return (
    <div className="board">
      <div className="stage bj">
        <div className="hand"><div className="cards" key={"d" + t?.id}>{t ? t.dealer.map((c, i) => <Card key={i} card={c} i={i} hidden={i === 1 && !t.shown} />) : <><i /><i /></>}</div>
          <div className="sum">Дилер <b className="num">{dealerSum}</b></div></div>
        <div className="hands">{(t?.hands || [{ cards: [] }]).map((x, n) => (
          <div className="hand" key={n + "-" + t?.id} data-now={(on && t.split && t.at === n) || undefined}>
            <div className="cards">{x.cards.length || t ? x.cards.map((c, i) => <Card key={i} card={c} i={i} />) : <><i /><i /></>}</div>
            <div className="sum">{t?.split ? `Рука ${n + 1}` : "Ты"} <b className="num">{x.cards.length ? handValue(x.cards).sum : ""}</b></div>
          </div>))}</div>
        <Result result={result} idle={on ? "Дилер берёт карты до 17" : "Блэкджек платит 3 к 2"} />
      </div>
      <aside>
        <BetPanel label="Раздать" onPlay={start} action={acts} />
        <Rules>
          <p>Набери больше дилера, но не больше 21. Картинки по 10, туз 1 или 11. Обычная победа платит x2, блэкджек с раздачи x2.5, при ничьей ставка возвращается.</p>
          <p>Удвоить: ставка вдвое больше и ровно одна карта. Разделить: две карты одного достоинства становятся двумя руками.</p></Rules>
      </aside>
    </div>
  );
}
