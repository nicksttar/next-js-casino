import Link from "next/link";
import { Die } from "./Dice";
import { Sym } from "./Symbols";
import { X_TILES } from "../../lib/logic.mjs";
import { Card } from "./Card";

const ART = {
  "dice-duel": <div className="art-dice"><Die value={6} idle /><Die value={4} idle dark /></div>,
  triple7: <div className="art-slot">{["bell", "lemon", "cherry"].map((s, i) => (
    <span key={s} style={{ "--i": i }}><i><Sym id="seven" /><Sym id={s} /><Sym id="star" /><Sym id="seven" /></i></span>))}</div>,
  xplay: <div className="art-x"><div>{[...X_TILES, ...X_TILES].map((m, i) => <span key={i} className="xt" data-m={m}>x{m}</span>)}</div></div>,
  aviator: <svg className="art-crash" viewBox="0 0 300 160" aria-hidden="true">
    <path className="area" d="M0 160V150C120 148 215 118 262 38V160Z" /><path className="line" pathLength="1" d="M0 150C120 148 215 118 262 38" />
    <g transform="translate(262 38) rotate(-58)"><path className="plane" d="M24 0 4 6-8 24h-7l6-18-13 1-6 7h-5l4-14-4-14h5l6 7 13 1-6-18h7L4-6Z" /></g></svg>,
  plinko: <svg className="art-pl" viewBox="0 0 220 160" aria-hidden="true">
    <g>{[0, 1, 2, 3, 4].flatMap((r) => Array.from({ length: r + 3 }, (_, i) => <circle key={`${r}-${i}`} cx={110 + (i - (r + 2) / 2) * 30} cy={26 + r * 28} r="4.500" />))}</g>
    <circle className="ball" cx="110" cy="10" r="9" /></svg>,
  mines: <div className="art-mines">{Array.from({ length: 8 }, (_, i) => <span key={i}>{i === 1 || i === 6 ? <Sym id="gem" /> : i === 3 ? <Sym id="bomb" /> : null}</span>)}</div>,
  ladder: <div className="art-ladder">{[4, 3, 2, 1, 0].map((r) => <span key={r} style={{ "--r": r }} />)}</div>,
  blackjack: <div className="art-cards"><Card card={{ r: 1, suit: "s" }} /><Card card={{ r: 12, suit: "h" }} /></div>,
  scratch: <div className="art-scratch">{[5, 100, 100, 2, 100, 1].map((m, i) => <span key={i} data-on={m === 100 || undefined}>{m === 100 ? "x100" : ""}</span>)}</div>,
  pharaoh: <div className="art-ph"><Sym id="ankh" /><Sym id="pharaoh" /><Sym id="eye" /></div>,
};

/** Плитка игры в лобби */
export default function GameWrapper({ slug, title, text }) {
  return (
    <Link href={`/home/games/${slug}`} className="tile" data-game={slug}>
      <div className="art" aria-hidden="true">{ART[slug]}</div>
      <h2>{title}</h2>
      <p>{text}</p>
    </Link>
  );
}
