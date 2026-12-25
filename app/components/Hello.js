"use client";
import { useStore } from "../lib/store";
export default function Hello() {
  const { name } = useStore();
  return (
    <div className="lobby-head">
      <h1 className="hello">{name ? `${name}, во что играем?` : "Во что играем?"}</h1>
      <p className="hint">Деньги игровые, вывести их нельзя</p>
    </div>
  );
}
