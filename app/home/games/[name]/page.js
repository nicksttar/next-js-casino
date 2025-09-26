"use client";

import { useMemo } from "react";
import Link from "next/link";

// Карта для сопоставления имени игры из URL с её параметрами
const gameMap = {
  "dice-duel": {
    title: "Кости",
    src: "/games/dice_duel/index.html", // Путь к игре в папке public
  },
  "xplay": {
    title: "XPlay",
    src: "/games/xplay/index.html",},
  "triple7": { // Возвращаем игру "Слот 777"
    title: "777",
    src: "/games/triple7/index.html",
  }
  // "rock-paper-scissors": {
  //   title: "Камень, ножницы, бумага",
  //   src: "/games/rock-paper-scissors/index.html",
  // },
};

/**
 * Страница для отображения конкретной игры в iframe.
 */
export default function GamePage({ params }) {
  const { name } = params;
  const game = useMemo(() => gameMap[name], [name]);

  if (!game) {
    return (
      <div className="container py-5 text-center">
        <h1 className="display-4">Игра не найдена</h1>
        <p className="lead">Игра с названием "{name}" не существует.</p>
        <Link href="/home" className="btn btn-primary mt-3">
          Вернуться к списку игр
        </Link>
      </div>
    );
  }

  return (
    <main className="d-flex flex-column h-100 flex-grow-1">
      {/* Заголовок страницы игры и кнопка "Назад" */}
      <div className="container-fluid py-3 bg-body-tertiary border-bottom shadow-sm">
        <div className="container d-flex justify-content-between align-items-center">
          <h1 className="h4 mb-0 fw-bold">{game.title}</h1>
          <Link href="/home" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left me-2"></i>
            Назад к играм
          </Link>
        </div>
      </div>
      <div className="flex-grow-1 d-flex justify-content-center align-items-center p-4 bg-body-secondary">
        <iframe
          src={game.src}
          title={game.title}
          className="shadow-lg rounded"
          style={{ border: "none", width: "100%", maxWidth: "800px", height: "600px", maxHeight: "80vh" }}
          allowFullScreen
        ></iframe>
      </div>
    </main>
  );
}
