import Link from "next/link";
export default function NotFound() {
  return (
    <main className="enter">
      <h1>Такой игры нет</h1>
      <p>Проверь адрес или выбери игру из списка.</p>
      <Link href="/home" className="go">К играм</Link>
    </main>
  );
}
