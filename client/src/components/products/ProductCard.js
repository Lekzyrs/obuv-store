import React from 'react';
import { formatPrice, calculateDiscountedPrice } from '../../utils/formatters';
import { getProductImageUrl } from '../../utils/imageHelpers';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const hasDiscount = product.discount > 0;
  const discountedPrice = calculateDiscountedPrice(
    product.price,
    product.discount,
  );
  const isOutOfStock = product.stock_quantity === 0;
  const isHighDiscount = product.discount > 15;

  const getCardStyle = () => {
    if (isOutOfStock) {
      return { backgroundColor: '#e0f7fa' };
    }
    if (isHighDiscount) {
      return { backgroundColor: '#2E8B57' };
    }
    return {};
  };

  return (
    <div className="product-card" style={getCardStyle()}>
      <div className="product-image-container">
        <img
          src={getProductImageUrl(product)}
          alt={product.name}
          className="product-image"
          onError={e => {
            e.target.src = '/assets/picture.png';
          }}
        />
      </div>

      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>

        <div className="product-details">
          <p className="product-category">
            <span className="label">Категория товара:</span>{' '}
            {product.category?.name || 'Не указана'}
          </p>

          {product.description && (
            <p className="product-description">
              <span className="label">Описание товара:</span>{' '}
              {product.description}
            </p>
          )}

          <p className="product-manufacturer">
            <span className="label">Производитель:</span>{' '}
            {product.manufacturer?.name || 'Не указан'}
          </p>

          <p className="product-supplier">
            <span className="label">Поставщик:</span>{' '}
            {product.supplier?.name || 'Не указан'}
          </p>

          <div className="product-price-row">
            <span className="label">Цена:</span>
            {hasDiscount ? (
              <span className="price-with-discount">
                <span className="old-price">{formatPrice(product.price)}</span>
                <span className="new-price">
                  {formatPrice(discountedPrice)}
                </span>
              </span>
            ) : (
              <span className="regular-price">
                {formatPrice(product.price)}
              </span>
            )}
            <span className="product-discount-label">
              Действующая скидка: {product.discount}%
            </span>
          </div>

          <div className="product-details-row">
            <span className="label">Единица измерения:</span>
            <span className="product-unit">{product.unit}</span>
          </div>

          <div className="product-details-row">
            <span className="label">Количество на складе:</span>
            <span className="product-stock">
              {product.stock_quantity} {product.unit}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
