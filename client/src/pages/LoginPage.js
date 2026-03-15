import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./LoginPage.css";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Пожалуйста, заполните все поля");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await login(email, password);

      // Перенаправление в зависимости от роли
      switch (data.user.role) {
        case "Администратор":
          navigate("/admin/products");
          break;
        case "Менеджер":
          navigate("/manager/products");
          break;
        case "Авторизированный клиент":
          navigate("/client/products");
          break;
        default:
          navigate("/guest/products");
      }
    } catch (err) {
      setError(err.message || "Неверный email или пароль");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestAccess = () => {
    navigate("/guest/products");
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-box">
          <img src="/assets/logo.png" alt="ООО Обувь" className="login-logo" />
          <h1 className="login-title">ООО "Обувь"</h1>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Введите email"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Пароль</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль"
                disabled={loading}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? "Вход..." : "Войти"}
            </button>
          </form>

          <button
            onClick={handleGuestAccess}
            className="btn btn-secondary btn-block"
            disabled={loading}
          >
            Войти как гость
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
