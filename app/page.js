"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { set, START, money, useStore } from "./lib/store";
import { Die } from "./components/games/Dice";

export default function Enter() {
  const router = useRouter(), s = useStore();
  const [name, setName] = useState("");
  const enter = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (n) set({ name: n });
    router.push("/home");
  };
  return (
    <main className="enter">
      <div className="enter-dice" aria-hidden="true"><Die value={5} idle /><Die value={3} idle dark /></div>
      <h1>Твоя удача ждёт</h1>
      <p>Десять игр и {money(START)} на старте. Деньги игровые, проиграть настоящие тут нельзя.</p>
      <form onSubmit={enter}>
        <label className="sr" htmlFor="name">Как тебя зовут</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoComplete="nickname"
          placeholder={s.name || "Как тебя зовут"} />
        <button className="go">Начать игру</button>
      </form>
    </main>
  );
}
