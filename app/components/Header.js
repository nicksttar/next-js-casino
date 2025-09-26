"use client";

import { useState, useEffect } from "react";
import { Dropdown } from "react-bootstrap";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState("light"); // По умолчанию светлая тема

  // Применяем тему к <html> при изменении состояния
  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
  };

  // Не показываем шапку на главной странице входа
  if (pathname === "/") {
    return null;
  }

  return (
    <header className="navbar navbar-expand-lg bg-body-tertiary shadow-sm sticky-top">
      <div className="container">
        <Link href="/home" className="navbar-brand fw-bold fs-4">
          <i className="bi bi-gem me-2"></i>
          DDD Casino
        </Link>
        <div className="d-flex align-items-center ms-auto">
          {/* Кнопка Баланса */}
          <div className="me-3">
            <span className="navbar-text fw-bold">Баланс: </span>
            <span className="badge bg-warning text-dark fs-6">1250$</span>
          </div>

          {/* Переключатель темы */}
          <button onClick={toggleTheme} className="btn btn-outline-secondary me-3" aria-label="Toggle theme">
            <i className={`bi ${theme === "light" ? "bi-moon-stars-fill" : "bi-sun-fill"}`}></i>
          </button>

          {/* Кнопка личного кабинета с выпадающим меню */}
          <Dropdown align="end">
            <Dropdown.Toggle variant="outline-secondary" id="dropdown-profile">
              <i className="bi bi-person-circle fs-5"></i>
            </Dropdown.Toggle>

            <Dropdown.Menu>
              <Dropdown.Item as={Link} href="/home/profile">Личный кабинет</Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item as={Link} href="/">
                <i className="bi bi-box-arrow-right me-2"></i>Выйти
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </div>
    </header>
  );
}
