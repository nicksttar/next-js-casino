import GameWrapper from "../components/games/GameWrapper";
import Hello from "../components/Hello";
import { GAMES } from "../lib/games";

export const metadata = { title: "Игры" };
export default function HomePage() {
  return (
    <main className="wrap fit">
      <Hello />
      <div className="lobby">{GAMES.map((g) => <GameWrapper key={g.slug} {...g} />)}</div>
    </main>
  );
}
