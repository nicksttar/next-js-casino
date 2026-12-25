// Порядок здесь = порядок в списке игр
export const GAMES = [
  { slug: "aviator", title: "Авиатор", text: "Забери, пока не улетел" },
  { slug: "plinko", title: "Плинко", text: "Шарик сам найдёт свою лунку" },
  { slug: "mines", title: "Мины", text: "Открывай клетки и вовремя уйди" },
  { slug: "blackjack", title: "Блэкджек", text: "Набери 21 раньше дилера" },
  { slug: "triple7", title: "777", text: "Три барабана, джекпот x777" },
  { slug: "dice-duel", title: "Кости", text: "Твоя сумма против дилера" },
  { slug: "ladder", title: "Лесенка", text: "Восемь ступеней наверх" },
  { slug: "scratch", title: "Лотерея", text: "Сотри и найди три одинаковых" },
  { slug: "pharaoh", title: "Фараон", text: "Каскады, иксы и покупка бонуса" },
  { slug: "xplay", title: "XPlay", text: "Лента множителей до x100" },
];
export const gameTitle = (slug) => GAMES.find((g) => g.slug === slug)?.title ?? slug;
