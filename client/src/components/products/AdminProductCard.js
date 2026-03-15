import React from 'react';
import { formatPrice, calculateDiscountedPrice } from '../../utils/formatters';
import { getProductImageUrl } from '../../utils/imageHelpers';
import './AdminProductCard.css';

const AdminProductCard = ({ product, onEdit, onDelete }) => {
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
    <div className="admin-product-card" style={getCardStyle()}>
      <div className="admin-product-image">
        <img
          src={getProductImageUrl(product)}
          alt={product.name}
          onError={e => {
            e.target.src = '/assets/picture.png';
          }}
        />
      </div>

      <div className="admin-product-info">
        <h3 className="admin-product-name">{product.name}</h3>

        <div className="admin-product-details">
          <p>
            <span className="label">Артикул:</span> {product.article}
          </p>
          <p>
            <span className="label">Категория:</span>{' '}
            {product.category?.name || 'Не указана'}
          </p>
          <p>
            <span className="label">Производитель:</span>{' '}
            {product.manufacturer?.name || 'Не указан'}
          </p>
          <p>
            <span className="label">Поставщик:</span>{' '}
            {product.supplier?.name || 'Не указан'}
          </p>

          <div className="admin-price-row">
            <span className="label">Цена:</span>
            {hasDiscount ? (
              <>
                <span className="old-price">{formatPrice(product.price)}</span>
                <span className="new-price">
                  {formatPrice(discountedPrice)}
                </span>
              </>
            ) : (
              <span className="regular-price">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <p>
            <span className="label">В наличии:</span> {product.stock_quantity}{' '}
            {product.unit}
          </p>
          <p>
            <span className="label">Скидка:</span> {product.discount}%
          </p>
        </div>
      </div>

      <div className="admin-product-actions">
        <button
          className="btn-edit"
          onClick={() => onEdit(product)}
          title="Редактировать"
        >
          ✎
        </button>
        <button
          className="btn-delete"
          onClick={() => onDelete(product)}
          title="Удалить"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default AdminProductCard;
