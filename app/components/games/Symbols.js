// Все символы нарисованы вручную на сетке 64x64
const L = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };
const letter = (ch, c) => <text x="32" y="49" textAnchor="middle" fontSize="50" fontWeight="800" fill={c} style={{ fontFamily: "inherit" }}>{ch}</text>;
const S = {
  seven: <path fill="#e5383b" d="M11 9h43v12C42 32 36 43 34 56H19c2-14 9-25 19-33H24v7H11Z" />,
  star: <path fill="#ffb800" stroke="#ffb800" strokeWidth="5" strokeLinejoin="round" d="m32 9 7 15.500 17 2-12.500 11.500 3.300 16.500L32 46.300 17.200 54.500l3.300-16.500L8 26.500l17-2Z" />,
  bell: <><path fill="#ffc531" d="M32 8c-12 0-18 8-18 19 0 11-2 15-7 20h50c-5-5-7-9-7-20C50 16 44 8 32 8Z" /><path fill="#e09a00" d="M7 47h50v5H7Z" /><circle cx="32" cy="55" r="5" fill="#e09a00" /></>,
  melon: <><path fill="#12a150" d="M4 24h56a28 28 0 0 1-56 0Z" /><path fill="#fff" d="M9 24h46a23 23 0 0 1-46 0Z" /><path fill="#f0484b" d="M12 24h40a20 20 0 0 1-40 0Z" /><g fill="#2a1215"><ellipse cx="23" cy="30" rx="1.800" ry="2.800" /><ellipse cx="32" cy="35" rx="1.800" ry="2.800" /><ellipse cx="41" cy="30" rx="1.800" ry="2.800" /></g></>,
  lemon: <><path fill="#ffd93b" d="M9 40c-4-3-4-6-1-8 3-12 14-20 28-19 6-4 11-5 15-3s4 7 1 12c4 13-3 26-15 30-11 4-22-1-28-12Z" /><path {...L} stroke="#fff3b0" strokeWidth="4" d="M18 32c2-6 7-10 13-11" /></>,
  cherry: <><path {...L} stroke="#12a150" strokeWidth="4" d="M19 38c1-13 8-23 24-29-1 12 1 20 4 27" /><path fill="#12a150" d="M43 9c-8-5-17-3-21 4 8 4 16 3 21-4Z" /><circle cx="18" cy="45" r="12" fill="#e5383b" /><circle cx="46" cy="45" r="12" fill="#e5383b" /><path {...L} stroke="#ff9c9e" strokeWidth="3" d="M12 43c.5-2.500 2-4 4-5m24 5c.5-2.500 2-4 4-5" /></>,

  book: <><path fill="#a4511c" d="M9 10h42a4 4 0 0 1 4 4v40H13a6 6 0 0 1-6-6V12Z" /><path fill="#fff1cf" d="M13 46h42v6H13a3 3 0 0 1 0-6Z" /><path fill="#ffc531" d="M31 15c5 0 8 5 5 10l-3 3h7v5h-6.500v9h-5v-9H22v-5h7l-3-3c-3-5 0-10 5-10Zm0 4.500c-2 0-2.500 2-1.500 3.500l1.500 2 1.500-2c1-1.500.5-3.500-1.500-3.500Z" /></>,
  pharaoh: <><path fill="#ffc531" d="M32 5c-13 0-19 8-20 20L6 52h13l3-6h20l3 6h13l-6-27C51 13 45 5 32 5Z" /><path {...L} stroke="#2446c8" strokeWidth="4" d="m15 24-5 25M20 14l-1 34m30-24 5 25M44 14l1 34" /><path fill="#e8a868" d="M22 19h20v16c0 7-5 11-10 11s-10-4-10-11Z" /><path fill="#2446c8" d="M22 19h20v-4H22Zm7 27h6v13h-6Z" /><path {...L} stroke="#1b1b1b" strokeWidth="2.500" d="M25 28h4m6 0h4M29 38h6" /><path {...L} stroke="#e5383b" strokeWidth="3" d="M32 15V8" /></>,
  anubis: <><path fill="#25262e" d="M22 4c-5 8-6 17-5 25l-2 12-5 6 3 4 13-2 5 6h17V34l-5-12c2-7 1-13-2-18l-7 14h-6Z" /><path fill="#ffc531" d="M31 55h17v5H31Zm3-9h14v5H34Z" /><path {...L} stroke="#ffc531" strokeWidth="3" d="M24 31h6" /></>,
  ankh: <path fill="#12a150" d="M32 5c9 0 15 7 13 15-1 5-4 8-7 11h15v9H37v19H27V40H11v-9h15c-3-3-6-6-7-11C17 12 23 5 32 5Zm0 8c-4 0-6 3-5 7 .7 3 3 5 5 7.500 2-2.500 4.300-4.500 5-7.500 1-4-1-7-5-7Z" />,
  scarab: <><path {...L} stroke="#0c6f86" strokeWidth="4" d="m16 28-9-6m8 18H5m12 9-7 7m38-28 9-6m-8 18h10m-12 9 7 7" /><path fill="#17a3c4" d="M32 22c12 0 17 8 17 18S42 59 32 59 15 50 15 40s5-18 17-18Z" /><path fill="#0c6f86" d="M20 21c0-8 5-13 12-13s12 5 12 13c-3 3-7 4-12 4s-9-1-12-4Z" /><path {...L} stroke="#0c6f86" strokeWidth="3" d="M32 27v31" /></>,
  eye: <><path fill="#fff" d="M6 28c9-11 41-13 52 0-10 13-42 13-52 0Z" /><g {...L} stroke="#2446c8" strokeWidth="5"><path d="M6 28c9-11 41-13 52 0-10 13-42 13-52 0ZM8 14c14-7 35-7 47 0M25 38l-3 17m13-17c2 10 9 15 17 13 5-1 5-7 0-7" /></g><circle cx="32" cy="27" r="7" fill="#2446c8" /></>,
  ace: letter("A", "#e5383b"), king: letter("K", "#2f6bff"), queen: letter("Q", "#8b46d8"),
  gem: <><path fill="#19c2d1" d="M17 11h30l12 15-27 30L5 26Z" /><path fill="#8be9f0" d="M17 11h30l-6 15H23Z" /><path fill="#0e9aa8" d="M23 26h18l-9 30Z" /></>,
  bomb: <><path {...L} stroke="#8a8a88" strokeWidth="4" d="M40 19c3-8 8-11 15-9" /><circle cx="29" cy="38" r="20" fill="#25262e" /><path fill="#25262e" d="m35 13 11 7-6 9-11-7Z" /><path {...L} stroke="#fff" strokeOpacity=".55" strokeWidth="4" d="M17 37c.5-5 3-9 8-11" /><circle cx="56" cy="10" r="5" fill="#ff7a2f" /></>,
};
export const Sym = ({ id }) => <svg className="sym" viewBox="0 0 64 64" aria-hidden="true">{S[id]}</svg>;
