"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { set, useStore, visible } from "../lib/store";
import Icon from "./Icon";
import Money from "./Money";

export default function Header() {
  const s = useStore(), path = usePathname();
  // Первое значение из браузера показываем сразу, без анимации
  const warm = useRef(false);
  useEffect(() => { if (s.ready) warm.current = true; }, [s.ready]);

  // Страница из кеша браузера могла застыть посреди раунда
  useEffect(() => {
    const f = (e) => { if (e.persisted) location.reload(); };
    addEventListener("pageshow", f);
    return () => removeEventListener("pageshow", f);
  }, []);

  return (
    <header className="top">
      <Link href={path === "/" ? "/" : "/home"} className="brand">
        <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" /><circle cx="9.500" cy="9.500" r="3" /><circle cx="16" cy="16" r="3" /><circle cx="22.500" cy="22.500" r="3" /></svg>
        <span>Mini-Games</span>
      </Link>
      {path !== "/" && (
        <div className="balance" aria-label="Баланс" data-ready={s.ready}><Money value={visible(s)} live={warm.current} /></div>
      )}
      <div className="tools">
        <button type="button" onClick={() => set({ sound: !s.sound })} aria-label={s.sound ? "Выключить звук" : "Включить звук"}><Icon name={s.sound ? "sound" : "mute"} /></button>
        <button type="button" onClick={() => set({ theme: s.theme === "dark" ? "light" : "dark" })} aria-label={s.theme === "dark" ? "Светлая тема" : "Тёмная тема"}><Icon name={s.theme === "dark" ? "sun" : "moon"} /></button>
        {path !== "/" && <Link href="/home/profile" aria-label="Профиль"><Icon name="user" /></Link>}
      </div>
    </header>
  );
}
