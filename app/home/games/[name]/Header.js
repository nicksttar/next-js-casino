"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  // Не показываем шапку на главной странице входа
  if (pathname === "/") {
    return null;
  }

  return (
    <header className="bg-dark text-white shadow-sm">
      <div className="container d-flex justify-content-between align-items-center py-3">
        <Link href="/home" className="navbar-brand fw-bold">
          NextCasino
        </Link>
        <div className="d-flex align-items-center">
          <span className="me-4">Баланс: 1250$</span>
          <Link href="/home/profile" className="btn btn-outline-light">
            Личный кабинет
          </Link>
        </div>
      </div>
    </header>
  );
}