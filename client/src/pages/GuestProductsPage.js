import React, { useEffect } from "react";
import Header from "../components/common/Header";
import ProductList from "../components/products/ProductList";
import { useProducts } from "../hooks/useProducts";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import "./ProductsPage.css";

const GuestProductsPage = () => {
  const { products, loading, error, updateFilters, reload } = useProducts();

  useEffect(() => {
    console.log("GuestProductsPage загружает товары");
    updateFilters({});
  }, [updateFilters]);

  if (loading && products.length === 0) {
    return (
      <div className="products-page">
        <Header />
        <div className="loading-container">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="products-page">
      <Header />
      <div className="products-header">
        <h2>Каталог товаров (Гость)</h2>
      </div>
      <div className="products-content">
        {error && <ErrorMessage message={error} onRetry={reload} />}

        {!error && products.length === 0 && !loading && (
          <div className="no-products">
            <p>Товары не найдены</p>
            <button onClick={reload} className="btn-reload">
              Обновить
            </button>
          </div>
        )}

        <ProductList
          products={products}
          loading={false}
          error={error}
          onRetry={reload}
        />
      </div>
    </div>
  );
};

export default GuestProductsPage;
