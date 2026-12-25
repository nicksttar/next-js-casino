import localFont from "next/font/local";
import "./globals.css";
import Header from "./components/Header";

// adjustFontFallback выключен: иначе на Windows кириллица берётся из Arial, а не из Onest
const onest = localFont({
  src: "./fonts/onest-latin-wght-normal.woff2", weight: "100 900", variable: "--f-latin", display: "swap", adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2212" }],
});
const onestCyr = localFont({
  src: "./fonts/onest-cyrillic-wght-normal.woff2", weight: "100 900", variable: "--f-cyr", display: "swap", adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0301,U+0400-045F,U+0490-0491,U+2116" }],
});

export const metadata = {
  title: { default: "Mini-Games", template: "%s | Mini-Games" },
  description: "Десять мини-игр на игровые деньги: авиатор, плинко, мины, слоты, блэкджек и другие.",
};
// Тема ставится до первой отрисовки, чтобы экран не мигал
const theme = `try{document.documentElement.dataset.theme=JSON.parse(localStorage.getItem("mini-games")).theme||"light"}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className={`${onest.variable} ${onestCyr.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
