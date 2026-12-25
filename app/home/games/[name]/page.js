import Link from "next/link";
import { notFound } from "next/navigation";
import Dice from "../../../components/games/Dice";
import Slot777 from "../../../components/games/Slot777";
import XPlay from "../../../components/games/XPlay";
import Crash from "../../../components/games/Crash";
import Pharaoh from "../../../components/games/Pharaoh";
import Plinko from "../../../components/games/Plinko";
import Mines from "../../../components/games/Mines";
import Ladder from "../../../components/games/Ladder";
import Scratch from "../../../components/games/Scratch";
import Blackjack from "../../../components/games/Blackjack";
import Icon from "../../../components/Icon";
import { GAMES, gameTitle } from "../../../lib/games";

const PLAY = {
  aviator: Crash, plinko: Plinko, mines: Mines, blackjack: Blackjack, triple7: Slot777,
  "dice-duel": Dice, ladder: Ladder, scratch: Scratch, pharaoh: Pharaoh, xplay: XPlay,
};

export const generateStaticParams = () => GAMES.map((g) => ({ name: g.slug }));
export const dynamicParams = false;
export async function generateMetadata({ params }) {
  return { title: gameTitle((await params).name) };
}
export default async function GamePage({ params }) {
  const { name } = await params;
  const Game = PLAY[name];
  if (!Game) notFound();
  return (
    <main className="wrap fit" data-game={name}>
      <div className="game-head">
        <Link href="/home" aria-label="Назад к играм"><Icon name="back" /></Link>
        <h1>{gameTitle(name)}</h1>
        <span id="rules-slot" />
      </div>
      <Game />
    </main>
  );
}
