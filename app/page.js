"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Начальная страница-приветствие и форма входа.
 */
export default function Home() {
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const router = useRouter();

  // Стили для центрирования и оформления
  const containerStyle = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#FFFFFF",
    color: "#212529",
  };

  const titleStyle = {
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    fontSize: "6rem",
    fontWeight: "700",
    textAlign: "center",
  };

  const subtitleStyle = {
    fontSize: "1.25rem",
    color: "#6c757d",
    marginTop: "1rem",
    maxWidth: "600px",
    textAlign: "center",
  };

  const handleLogin = (e) => {
    e.preventDefault();
    // Пока просто переходим на /home.
    // В будущем здесь будет проверка логина и пароля.
    if (username) {
      router.push("/home");
    }
  };

  return (
    <div style={containerStyle}>
      {!showLogin ? (
        <>
          <h1 style={titleStyle}>Твоя удача ждет</h1>
          <p style={subtitleStyle}>
            Присоединяйся к тысячам победителей и начни выигрывать уже сегодня.
          </p>
          <button
            className="btn btn-dark btn-lg mt-4 px-5 fw-bold"
            onClick={() => setShowLogin(true)}
          >
            Начать игру
          </button>
        </>
      ) : (
        <form onSubmit={handleLogin} style={{ width: "320px" }}>
          <h2 className="h3 mb-3 fw-normal text-center">Вход</h2>
          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="username"
              placeholder="Логин"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <label htmlFor="username">Логин</label>
          </div>
          <button className="w-100 btn btn-lg btn-warning fw-bold" type="submit">
            Войти
          </button>
        </form>
      )}
    </div>
  );
}
