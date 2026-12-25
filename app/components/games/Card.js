const PATH = {
  h: "M16 28S3 20 3 11a6.500 6.500 0 0 1 13-2 6.500 6.500 0 0 1 13 2c0 9-13 17-13 17Z",
  d: "M16 3 27 16 16 29 5 16Z",
  s: "M16 3S4 12 4 19a6 6 0 0 0 10 4.500L12 29h8l-2-5.500A6 6 0 0 0 28 19C28 12 16 3 16 3Z",
  c: "M16 3a6 6 0 0 0-5 9.300A6 6 0 1 0 14 22.500L12 29h8l-2-6.500a6 6 0 1 0 3-10.200A6 6 0 0 0 16 3Z",
};
const FACE = { 1: "A", 11: "J", 12: "Q", 13: "K" }, SUIT = { s: "пик", h: "червей", d: "бубен", c: "треф" };

/** Игральная карта. hidden: рубашкой вверх */
export function Card({ card, hidden, i = 0 }) {
  const face = FACE[card.r] || card.r;
  return (
    <div className="card" style={{ "--i": i }} data-red={"hd".includes(card.suit) || undefined} data-hidden={hidden || undefined} role="img" aria-label={hidden ? "Закрытая карта" : `${face} ${SUIT[card.suit]}`}>
      <div className="card-in">
        <div className="card-front"><b>{face}</b><svg viewBox="0 0 32 32"><path d={PATH[card.suit]} /></svg></div>
        <div className="card-back" />
      </div>
    </div>
  );
}
