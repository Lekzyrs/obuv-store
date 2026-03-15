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
