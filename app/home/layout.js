export default function HomeLayout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      {children}

      {/* Подвал */}
      <footer className="py-3 mt-auto text-center text-body-secondary bg-body-tertiary">
        <p className="mb-0">&copy; 2024 DDD Casino. Все права защищены.</p>
      </footer>
    </div>
  );
}