import React from 'react';
import ProductCard from './ProductCard';
import './ProductList.css';

const ProductList = ({ products, loading, error, onRetry }) => {
  if (loading) {
    return (
      <div className="product-list-loading">
        <p>Загрузка товаров...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-list-error">
        <p>Ошибка: {error}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn-retry">
            Попробовать снова
          </button>
        )}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="product-list-empty">
        <p>Товары не найдены</p>
      </div>
    );
  }

  return (
    <div className="product-list">
      {products.map(product => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductList;
