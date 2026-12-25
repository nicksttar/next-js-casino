// Вся математика игр. Здесь нет ни React, ни анимаций, поэтому файл
// можно проверить отдельно: npm run rtp

/** Случайное число от 0 до 1 (не включая 1) */
const pool = new Uint32Array(1024);
let used = pool.length;
export function rnd() {
  if (used === pool.length) { globalThis.crypto.getRandomValues(pool); used = 0; }
  return pool[used++] / 2 ** 32;
}
const int = (n) => Math.floor(rnd() * n);
/** Округление до центов */
export const cents = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function weighted(table) {
  let left = rnd() * table.reduce((s, x) => s + x.weight, 0);
  for (const x of table) if ((left -= x.weight) < 0) return x;
  return table[table.length - 1];
}

/* ---------- Кости ---------- */
export function playDice(bet) {
  const you = [int(6) + 1, int(6) + 1];
  const dealer = [int(6) + 1, int(6) + 1];
  const a = you[0] + you[1], b = dealer[0] + dealer[1];
  const double = you[0] === you[1];
  const mult = a > b ? (double ? 3 : 2) : 0;
  return { you, dealer, a, b, double, mult, win: cents(bet * mult) };
}

/* ---------- XPlay ---------- */
export const X_TILES = [0.1, 0.2, 0.3, 1, 5, 100, 5, 1, 0.3, 0.2, 0.1];
export const X_ODDS = [
  { mult: 100, weight: 0.2 },
  { mult: 5, weight: 8 },
  { mult: 1, weight: 22 },
  { mult: 0.3, weight: 24 },
  { mult: 0.2, weight: 23 },
  { mult: 0.1, weight: 22.8 },
];
export function playX(bet) {
  const { mult } = weighted(X_ODDS);
  const spots = X_TILES.flatMap((m, i) => (m === mult ? [i] : []));
  return { mult, tile: spots[int(spots.length)], win: cents(bet * mult) };
}

/* ---------- 777 ---------- */
export const S_SYMBOLS = [
  { id: "seven", weight: 1, pay: 777 },
  { id: "star", weight: 2, pay: 70 },
  { id: "bell", weight: 3, pay: 25 },
  { id: "melon", weight: 4, pay: 15 },
  { id: "lemon", weight: 5, pay: 10 },
  { id: "cherry", weight: 6, pay: 6 },
];
export const S_TWO_CHERRIES = 2;
export const slotSymbol = () => weighted(S_SYMBOLS).id;
export function slotPay(row) {
  if (row.every((s) => s === row[0])) return S_SYMBOLS.find((s) => s.id === row[0]).pay;
  return row.filter((s) => s === "cherry").length === 2 ? S_TWO_CHERRIES : 0;
}
export function playSlot(bet) {
  const row = [slotSymbol(), slotSymbol(), slotSymbol()];
  const mult = slotPay(row);
  const hit = mult === 0 ? [] : row.flatMap((s, i) => (s === row[0] && mult !== S_TWO_CHERRIES) || s === "cherry" ? [i] : []);
  return { row, mult, hit, win: cents(bet * mult) };
}

/* ---------- Фараон: поле 6x5, каскады и множители ---------- */
export const P_COLS = 6, P_ROWS = 5;
export const P_TIERS = [8, 10, 12];      // сколько одинаковых нужно в любых местах
// pay: выплата за 8, 10 и 12+ символов, в ставках
export const P_SYMBOLS = [
  { id: "pharaoh", weight: 9, pay: [10, 25, 50] },
  { id: "anubis", weight: 10, pay: [2.5, 10, 25] },
  { id: "ankh", weight: 11, pay: [2, 5, 15] },
  { id: "scarab", weight: 12, pay: [1.5, 2, 12] },
  { id: "eye", weight: 13, pay: [1, 1.5, 10] },
  { id: "ace", weight: 15, pay: [0.5, 1, 6] },
  { id: "king", weight: 15, pay: [0.4, 0.9, 4] },
  { id: "queen", weight: 15, pay: [0.25, 0.75, 2] },
];
export const P_ORBS = [
  { x: 2, weight: 300 }, { x: 3, weight: 230 }, { x: 4, weight: 150 }, { x: 5, weight: 110 }, { x: 8, weight: 70 },
  { x: 10, weight: 50 }, { x: 15, weight: 30 }, { x: 25, weight: 18 }, { x: 50, weight: 8 }, { x: 100, weight: 3 }, { x: 500, weight: 0.3 },
];
export const P_BOOKS = 4;                 // книг для запуска бонуса
export const P_FREE = 15;                 // бесплатных вращений
export const P_BOOKS_AGAIN = 3, P_FREE_AGAIN = 5;
export const P_BUY = 100;                 // цена бонуса в ставках
export const P_MAX = 5000;                // предел выигрыша за вращение, в ставках
export const P_BOOK_PAY = 3;
export const P_CHANCE = { book: 0.025, orb: 0.0046, orbFree: 0.0408 }; // на одну клетку

let cellKey = 0;
function pCell(free, noBook) {
  const r = rnd(), orb = free ? P_CHANCE.orbFree : P_CHANCE.orb, k = ++cellKey;
  if (r < orb) return { k, id: "orb", x: weighted(P_ORBS).x };
  if (!noBook && r > 1 - P_CHANCE.book) return { k, id: "book" };
  return { k, id: weighted(P_SYMBOLS).id };
}
export const pharaohColumn = () => Array.from({ length: P_ROWS }, () => ({ k: ++cellKey, id: weighted(P_SYMBOLS).id }));

/**
 * Одно вращение целиком, со всеми каскадами.
 * free: бесплатное, total: накопленный множитель бонуса, buy: купленный запуск с гарантированными книгами
 */
export function playPharaoh(bet, { free = false, total = 0, buy = false } = {}) {
  // в столбце не больше одной книги
  const column = () => { let had = false; return Array.from({ length: P_ROWS }, () => { const c = pCell(free, had || buy); if (c.id === "book") had = true; return c; }); };
  let grid = Array.from({ length: P_COLS }, column);
  if (buy) shuffled(P_COLS, P_BOOKS).forEach((yes, c) => { if (yes) grid[c][int(P_ROWS)] = { k: ++cellKey, id: "book" }; });
  const steps = [];
  let base = 0;
  for (;;) {
    const count = {};
    for (const col of grid) for (const { id } of col) count[id] = (count[id] || 0) + 1;
    const wins = P_SYMBOLS.filter((s) => count[s.id] >= P_TIERS[0]).map((s) => {
      const n = count[s.id], pay = s.pay[n >= P_TIERS[2] ? 2 : n >= P_TIERS[1] ? 1 : 0];
      return { id: s.id, n, win: cents(pay * bet), pay };
    });
    steps.push({ grid, wins });
    if (!wins.length) break;
    base += wins.reduce((a, w) => a + w.pay, 0);
    const gone = new Set(wins.map((w) => w.id));
    grid = grid.map((col) => {
      const stay = col.filter((c) => !gone.has(c.id));
      let had = stay.some((c) => c.id === "book");
      const fresh = Array.from({ length: P_ROWS - stay.length }, () => { const c = pCell(free, had || buy); if (c.id === "book") had = true; return c; });
      return [...fresh, ...stay];
    });
  }
  const books = grid.flat().filter((c) => c.id === "book").length;
  const orbs = grid.flat().filter((c) => c.id === "orb").reduce((a, c) => a + c.x, 0);
  // множители работают, только если вращение что-то выиграло; в бонусе они остаются до конца
  const added = base > 0 ? orbs : 0;
  const mult = free ? Math.max(1, total + added) : Math.max(1, added);
  const bonus = books >= (free ? P_BOOKS_AGAIN : P_BOOKS);
  const scatter = !free && bonus ? P_BOOK_PAY : 0;
  // общий множитель бонуса применяется, когда в этом вращении выпал новый
  const used = free && !added ? 1 : mult;
  return { steps, base: cents(base * bet), used, added, total: free ? total + added : 0, books, bonus, scatter: cents(scatter * bet), win: cents(Math.min(P_MAX, base * used + scatter) * bet) };
}

/* ---------- Авиатор ---------- */
export const C_SPEED = 0.15;
export const crashAt = (sec) => Math.floor(Math.exp(C_SPEED * sec) * 100) / 100;
export const makeCrash = () => Math.min(1000, Math.max(1, Math.floor(96 / (1 - rnd())) / 100));

/* ---------- Плинко: 12 рядов, 13 лунок ---------- */
export const PL_ROWS = 12;
export const PL_RISK = {
  low: [10, 3, 1.6, 1.3, 1.1, 1, 0.5],
  mid: [33, 11, 4, 1.9, 1.1, 0.6, 0.3],
  high: [170, 22, 8, 2, 0.7, 0.2, 0.2],
};
export const plinkoSlots = (risk) => [...PL_RISK[risk], ...PL_RISK[risk].slice(0, -1).reverse()];
export function playPlinko(bet, risk) {
  const path = Array.from({ length: PL_ROWS }, () => int(2)); // 0 влево, 1 вправо
  const slot = path.reduce((a, b) => a + b, 0);
  const mult = plinkoSlots(risk)[slot];
  return { path, slot, mult, win: cents(bet * mult) };
}

/* ---------- Мины и Лесенка ---------- */
const HOUSE = 0.97;
const down = (n) => Math.floor(n * 100 + 1e-6) / 100;
function shuffled(n, bad) {
  const a = Array.from({ length: n }, (_, i) => i < bad);
  for (let i = n - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const M_CELLS = 25;
export const M_COUNTS = [1, 3, 5, 10];
export const makeMines = (bombs) => shuffled(M_CELLS, bombs);
export function minesMult(bombs, open) {
  let m = HOUSE;
  for (let i = 0; i < open; i++) m *= (M_CELLS - i) / (M_CELLS - bombs - i);
  return open ? down(m) : 1;
}
export const LD_ROWS = 8, LD_COLS = 5;
export const LD_COUNTS = [1, 2, 3];
export const makeLadder = (bombs) => Array.from({ length: LD_ROWS }, () => shuffled(LD_COLS, bombs));
export const ladderMult = (bombs, steps) => (steps ? down(HOUSE * (LD_COLS / (LD_COLS - bombs)) ** steps) : 1);

/* ---------- Лотерея ---------- */
export const SC_ODDS = [
  { mult: 100, weight: 0.08 },
  { mult: 20, weight: 0.8 },
  { mult: 5, weight: 5 },
  { mult: 2, weight: 14 },
  { mult: 1, weight: 18 },
  { mult: 0, weight: 62.12 },
];
export function playScratch(bet) {
  const { mult } = weighted(SC_ODDS);
  const others = SC_ODDS.map((o) => o.mult).filter((m) => m && m !== mult);
  const pool = others.flatMap((m) => [m, m]); // остальных не больше двух, чтобы не вышло лишней тройки
  const cells = mult ? [mult, mult, mult] : [];
  while (cells.length < 9) cells.push(pool.splice(int(pool.length), 1)[0]);
  for (let i = 8; i > 0; i--) { const j = int(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  return { cells, mult, win: cents(bet * mult) };
}

/* ---------- Блэкджек: шесть колод, дилер останавливается на 17 ---------- */
export function makeShoe() {
  const d = [];
  for (let n = 0; n < 6; n++) for (const suit of "shdc") for (let r = 1; r <= 13; r++) d.push({ r, suit });
  for (let i = d.length - 1; i > 0; i--) { const j = int(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
export function handValue(cards) {
  let sum = cards.reduce((s, c) => s + Math.min(c.r, 10), 0);
  const soft = cards.some((c) => c.r === 1) && sum + 10 <= 21;
  return { sum: soft ? sum + 10 : sum, soft };
}
export const isBlackjack = (cards) => cards.length === 2 && handValue(cards).sum === 21;
export const canSplit = (cards) => cards.length === 2 && Math.min(cards[0].r, 10) === Math.min(cards[1].r, 10);
/** Выплата одной руки. natural: блэкджек с раздачи, после разделения он не считается */
export function handPay(cards, dealer, bet, natural) {
  const p = handValue(cards).sum, d = handValue(dealer).sum;
  if (p > 21) return 0;
  if (natural && isBlackjack(cards)) return isBlackjack(dealer) ? bet : cents(bet * 2.5);
  if (isBlackjack(dealer)) return 0;
  return d > 21 || p > d ? bet * 2 : p === d ? bet : 0;
}
