"use client";
import { useState } from "react";
import { gameTitle } from "../../lib/games";
import { money, restart, set, START, useStore, visible } from "../../lib/store";

export default function ProfilePage() {
  const s = useStore(), st = s.stats;
  const [sure, setSure] = useState(false);
  return (
    <main className="wrap profile">
      <h1 className="hello">Профиль</h1>
      <div className="cols">
        <section>
          <label htmlFor="pname">Имя</label>
          <input id="pname" value={s.name} maxLength={20} placeholder="Как тебя зовут" onChange={(e) => set({ name: e.target.value })} />
          <dl>
            <div><dt>Баланс</dt><dd>{money(visible(s))}</dd></div>
            <div><dt>Сыграно раундов</dt><dd>{st.rounds}</dd></div>
            <div><dt>Из них в плюс</dt><dd>{st.wins}</dd></div>
            <div><dt>Лучший выигрыш</dt><dd>{st.best ? `${money(st.best)}, ${gameTitle(st.bestGame)}` : "ещё впереди"}</dd></div>
            <div><dt>Пополнений</dt><dd>{st.refills}</dd></div>
          </dl>
          {sure ? (
            <div className="sure">
              <p>Баланс станет {money(START)}, история и статистика сотрутся.</p>
              <button type="button" className="go" onClick={() => { restart(); setSure(false); }}>Начать заново</button>
              <button type="button" className="soft" onClick={() => setSure(false)}>Оставить как есть</button>
            </div>
          ) : <button type="button" className="soft" onClick={() => setSure(true)}>Начать заново</button>}
        </section>
        <section>
          <h2>Последние раунды</h2>
          {s.log.length ? (
            <ul className="log">{s.log.map((r) => (
              <li key={r.t + r.game}><span>{gameTitle(r.game)}</span><span className="num">{r.bet ? money(r.bet) : "бесплатно"}</span>
                <b className="num" data-up={r.win > r.bet}>{r.win > r.bet ? "+" : ""}{money(r.win - r.bet).replace("-", "−")}</b></li>))}</ul>
          ) : <p className="hint">Пока пусто. Сыграй раунд, и он появится здесь.</p>}
        </section>
      </div>
    </main>
  );
}
