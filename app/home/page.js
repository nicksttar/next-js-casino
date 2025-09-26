"use client";

import { useState } from "react";
import GameWrapper from "../components/games/GameWrapper.js";

// В будущем эти данные будут приходить с сервера
const allGames = [
  {
    id: "dice-duel",
    href: "/home/games/dice-duel",
    title: "Кости",
    description: "Сделайте ставку и бросьте кости. Угадайте результат, чтобы выиграть!",
    imageUrl: "/images/games/dice_duel.png",
    category: "fast",
  },
  {
    id: "xplay",
    href: "/home/games/xplay",
    title: "Xplay",
    description: "Классическая европейская рулетка. Делайте ваши ставки!",
    imageUrl: "/images/games/roulette.jpg",
    category: "roulette",
  },
  {
    id: "777",
    href: "/home/games/triple7", // Заглушка
    title: "Слоты 777",
    description: "Испытайте удачу на классическом игровом автомате с тремя барабанами.",
    imageUrl: "/images/games/777.png",
    category: "slots",
  },
];

const filters = [
  { key: "all", name: "Все игры" },
  { key: "fast", name: "Быстрые игры" },
  { key: "roulette", name: "Рулетки" },
  { key: "slots", name: "Слоты" },
];

/**
 * Главная страница со списком игр.
 */
export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredGames =
    activeFilter === "all"
      ? allGames
      : allGames.filter((game) => game.category === activeFilter);

  return (
    <main className="flex-grow-1">
      {/* Приветственный блок */}
      <section className="text-center bg-body-tertiary py-5">
        <div className="container">
          <h1 className="display-4 fw-bold">Добро пожаловать!</h1>
          <p className="lead text-muted">Выберите игру, чтобы начать.</p>
        </div>
      </section>

      {/* Фильтры */}
      <div className="container mt-4">
        <div className="d-flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={`btn ${activeFilter === filter.key ? "btn-warning" : "btn-outline-secondary"}`}
            >
              {filter.name}
            </button>
          ))}
        </div>
      </div>

      {/* Секция с играми */}
      <section className="py-5">
        <div className="container">
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-4">
            {filteredGames.map((game) => (
              <div key={game.id} className="col">
                <GameWrapper {...game} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
