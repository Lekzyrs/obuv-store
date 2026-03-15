import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Header.css";

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleProductsClick = () => {
    if (user?.role === "Администратор") {
      navigate("/admin/products");
    } else if (user?.role === "Менеджер") {
      navigate("/manager/products");
    } else {
      navigate("/client/products");
    }
  };

  const handleOrdersClick = () => {
    if (user?.role === "Администратор") {
      navigate("/admin/orders");
    } else if (user?.role === "Менеджер") {
      navigate("/manager/orders");
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <img src="/assets/logo.png" alt="ООО Обувь" className="header-logo" />
        <h1 className="header-title">ООО "Обувь"</h1>
      </div>

      <div className="header-nav">
        {isAuthenticated &&
          (user?.role === "Менеджер" || user?.role === "Администратор") && (
            <>
              <button className="nav-btn" onClick={handleProductsClick}>
                Товары
              </button>
              <button className="nav-btn" onClick={handleOrdersClick}>
                Заказы
              </button>
            </>
          )}
      </div>

      <div className="header-right">
        {isAuthenticated && (
          <>
            <span className="user-name">{user?.full_name}</span>
            <span className="user-role">({user?.role})</span>
            <button onClick={handleLogout} className="btn-logout">
              Выход
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
