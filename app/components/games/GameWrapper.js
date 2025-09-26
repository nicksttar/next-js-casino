"use client";

import Link from 'next/link';

/**
 * Обертка для игровых компонентов, отображающая их в виде карточки-ссылки.
 * @param {object} props - Свойства компонента.
 * @param {string} props.title - Название игры.
 * @param {string} props.description - Описание игры.
 * @param {string} props.href - URL для перехода на страницу игры.
 * @param {string} props.imageUrl - URL изображения для карточки.
 */
export default function GameWrapper({ title, description, href, imageUrl }) {
  return (
    <Link href={href} className="text-decoration-none text-dark game-card-link">
      <style jsx>{`
        .game-card-link .card {
          transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
          cursor: pointer;
        }
        .game-card-link:hover .card {
          transform: translateY(-5px);
          box-shadow: 0 0.5rem 1rem rgba(0,0,0,.15) !important;
        }
        .card-img-top {
          height: 180px;
          object-fit: cover;
        }
      `}</style>
      <div className="card h-100 shadow-sm">
        {imageUrl && <img src={imageUrl} className="card-img-top" alt={`Изображение для ${title}`} />}
        <div className="card-body d-flex flex-column p-3">
          <h5 className="card-title fw-bold">{title}</h5>
          <p className="card-text text-muted">{description}</p>
          <span className="btn btn-warning fw-bold w-100 mt-auto">
            Играть
          </span>
        </div>
      </div>
    </Link>
  );
}
