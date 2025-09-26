"use client";

import Link from "next/link";

export default function ProfilePage() {
  // Временные данные пользователя
  const user = {
    username: "DemoUser",
    balance: 1250,
    email: "demo@example.com",
    registrationDate: "2024-01-10",
  };

  return (
    <main className="container py-5 flex-grow-1">
      <h1 className="mb-4">Личный кабинет</h1>
      <div className="card">
        <div className="card-body">
          <div className="row">
            <div className="col-sm-3">
              <p className="mb-0 fw-bold">Имя пользователя</p>
            </div>
            <div className="col-sm-9">
              <p className="text-muted mb-0">{user.username}</p>
            </div>
          </div>
          <hr />
          <div className="row">
            <div className="col-sm-3">
              <p className="mb-0 fw-bold">Email</p>
            </div>
            <div className="col-sm-9">
              <p className="text-muted mb-0">{user.email}</p>
            </div>
          </div>
          <hr />
          <div className="row">
            <div className="col-sm-3">
              <p className="mb-0 fw-bold">Дата регистрации</p>
            </div>
            <div className="col-sm-9">
              <p className="text-muted mb-0">{user.registrationDate}</p>
            </div>
          </div>
        </div>
      </div>
      <Link href="/home" className="btn btn-primary mt-4">
        К списку игр
      </Link>
    </main>
  );
}
