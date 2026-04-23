const STATUS_COLORS = {
  'Новый': '#2196f3',
  'В обработке': '#ff9800',
  'Завершен': '#4caf50',
  'Отменен': '#f44336',
};

export const getStatusColor = status => STATUS_COLORS[status] || '#999';

export const formatPrice = (price) => {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
};

export const formatDiscount = (discount) => {
  return `${discount}%`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("ru-RU");
};

export const calculateDiscountedPrice = (price, discount) => {
  return price * (1 - discount / 100);
};
