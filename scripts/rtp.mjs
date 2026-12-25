// Проверка отдачи: сколько в среднем возвращается с каждого поставленного доллара
import * as L from "../app/lib/logic.mjs";
const N = 300_000, pct = (x) => (x * 100).toFixed(1) + "%";
const avg = (f, n = N) => { let s = 0; for (let i = 0; i < n; i++) s += f(); return s / n; };
console.log("Кости   ", pct(avg(() => L.playDice(1).mult)));
console.log("XPlay   ", pct(L.X_ODDS.reduce((s, x) => s + x.mult * x.weight, 0) / 100));
let s7 = 0;
for (const a of L.S_SYMBOLS) for (const b of L.S_SYMBOLS) for (const c of L.S_SYMBOLS)
  s7 += (a.weight * b.weight * c.weight) / 21 ** 3 * L.slotPay([a.id, b.id, c.id]);
console.log("777     ", pct(s7));
let base = 0, hits = 0, bonus = 0;
for (let i = 0; i < N; i++) { const o = L.playPharaoh(1); base += o.win; if (o.win) hits++; if (o.bonus) bonus++; }
const runBonus = () => {
  let total = 0, left = L.P_FREE, sum = 0;
  while (left-- > 0) { const f = L.playPharaoh(1, { free: true, total }); total = f.total; sum += f.win; if (f.bonus) left += L.P_FREE_AGAIN; }
  return sum;
};
const runs = Array.from({ length: 60_000 }, () => L.playPharaoh(1, { buy: true }).win + runBonus()).sort((x, y) => x - y);
const mean = runs.reduce((x, y) => x + y, 0) / runs.length, every = N / bonus;
console.log("Фараон  ", pct(base / N + mean / every), `(вращения ${pct(base / N)}, бонус раз в ${Math.round(every)})`);
console.log("  купленный бонус", pct(mean / L.P_BUY), `(обычно x${Math.round(runs[30_000])}, в плюс ${pct(runs.filter((x) => x > L.P_BUY).length / runs.length)})`);
for (const t of [1.5, 2, 10]) console.log(`Авиатор x${t}`, pct(avg(() => (L.makeCrash() >= t ? t : 0))));
for (const k of Object.keys(L.PL_RISK)) {
  let c = 1, s = 0; const m = L.plinkoSlots(k);
  for (let i = 0; i <= 12; i++) { s += c * m[i]; c = (c * (12 - i)) / (i + 1); }
  console.log(`Плинко ${k}`, pct(s / 4096));
}
for (const n of L.M_COUNTS) console.log(`Мины ${n}, три клетки`, pct(avg(() => (L.makeMines(n).slice(0, 3).some(Boolean) ? 0 : L.minesMult(n, 3)))));
for (const n of L.LD_COUNTS) console.log(`Лесенка ${n}, три ряда`, pct(avg(() => (L.makeLadder(n).slice(0, 3).some((r) => r[0]) ? 0 : L.ladderMult(n, 3)))));
console.log("Лотерея ", pct(avg(() => { const o = L.playScratch(1); const three = [1, 2, 5, 20, 100].filter((m) => o.cells.filter((c) => c === m).length >= 3); if (three.length !== (o.mult ? 1 : 0) || (three[0] ?? 0) !== o.mult) throw new Error("лишняя тройка"); return o.mult; })));
console.log("Блэкджек (брать до 17)", pct(avg(() => {
  const d = L.makeShoe(), p = [d.pop(), d.pop()], q = [d.pop(), d.pop()];
  if (!L.isBlackjack(p) && !L.isBlackjack(q)) { while (L.handValue(p).sum < 17) p.push(d.pop()); while (L.handValue(q).sum < 17) q.push(d.pop()); }
  return L.handPay(p, q, 1, true);
}, 40_000)), "с умной игрой выше");
