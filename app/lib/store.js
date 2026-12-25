"use client";
import { useSyncExternalStore } from "react";
import { cents } from "./logic.mjs";

const KEY = "mini-games";
export const START = 1000;
const FRESH = {
  name: "", balance: START, bet: 50, theme: "light", sound: true, music: true, fast: false,
  stats: { rounds: 0, wins: 0, best: 0, bestGame: "", refills: 0 },
  log: [],       // последние раунды для профиля
  free: null,    // незаконченный бонус «Фараона»
};
// held: выигрыш уже на балансе, но на экране ещё крутится анимация.
// Если закрыть страницу посреди раунда, деньги не пропадут.
const SERVER = { ...FRESH, held: 0, ready: false };
let state = SERVER;
const subs = new Set();

function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    const ok = Number.isFinite(s.balance) && s.balance >= 0;
    return { ...FRESH, ...s, balance: ok ? s.balance : START, stats: { ...FRESH.stats, ...s.stats } };
  } catch { return { ...FRESH }; }
}
export function set(patch) {
  state = { ...state, ...patch };
  const { held, ready, ...save } = state;
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* хранилище недоступно */ }
  document.documentElement.dataset.theme = state.theme;
  subs.forEach((f) => f());
}
function subscribe(f) {
  if (!state.ready) state = { ...read(), held: 0, ready: true };
  const sync = (e) => { if (e.key === KEY) { state = { ...read(), held: state.held, ready: true }; f(); } };
  subs.add(f);
  addEventListener("storage", sync);
  return () => { subs.delete(f); removeEventListener("storage", sync); };
}
export const get = () => state;
export const useStore = () => useSyncExternalStore(subscribe, get, () => SERVER);
/** Баланс, который видит игрок */
export const visible = (s = state) => cents(s.balance - s.held);

function record(game, bet, win) {
  const st = state.stats;
  return {
    stats: {
      ...st, rounds: st.rounds + 1, wins: st.wins + (win > bet ? 1 : 0),
      best: Math.max(st.best, win), bestGame: win > st.best ? game : st.bestGame,
    },
    log: [{ game, bet, win, t: Date.now() }, ...state.log].slice(0, 30),
  };
}
/** Раунд с известным исходом: списывает ставку и сразу зачисляет выигрыш, но прячет его до reveal() */
export function settle(game, bet, win) {
  if (bet > visible()) return false;
  set({ balance: cents(state.balance - bet + win), held: cents(state.held + win), ...record(game, bet, win) });
  return true;
}
/** Показывает выигрыш. Без суммы показывает всё, что было спрятано */
export const reveal = (sum = state.held) => { if (state.held) set({ held: Math.max(0, cents(state.held - sum)) }); };
/** Раунд, где исход зависит от игрока */
export function take(bet) {
  if (bet > visible()) return false;
  set({ balance: cents(state.balance - bet) });
  return true;
}
export const finish = (game, bet, win) => set({ balance: cents(state.balance + win), ...record(game, bet, win) });
export const credit = (win) => set({ balance: cents(state.balance + win) });
export const refill = () => set({ balance: cents(state.balance + START), stats: { ...state.stats, refills: state.stats.refills + 1 } });
export const restart = () => set({ balance: START, held: 0, bet: 50, stats: FRESH.stats, log: [], free: null });

export const money = (n) =>
  n.toLocaleString("ru-RU", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " $";
export const mult = (n) => "x" + String(n);
