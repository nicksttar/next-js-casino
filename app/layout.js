import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import Header from "./components/Header";

export const metadata = {
  title: "Next.js Casino",
  description: "A simple casino app built with Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className="h-100">
      <body className="d-flex flex-column h-100">
        <div id="root" className="d-flex flex-column flex-grow-1">
          <Header/>
          {/* Основной контент будет здесь */}
          {children}
        </div>
      </body>
    </html>
  );
}