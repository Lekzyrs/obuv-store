export const imageMapping = {
  А112Т4: '1.jpg',
  F635R4: '2.jpg',
  H782T5: '3.jpg',
  G783F5: '4.jpg',
  J384T6: '5.jpg',
  D572U8: '6.jpg',
  F572H7: '7.jpg',
  D329H3: '8.jpg',
  B320R5: '9.jpg',
  G432E4: '10.jpg',
};

export const getProductImageUrl = product => {
  if (product.image_url && product.image_url !== 'picture.png') {
    return `http://localhost:5001/uploads/products/${product.image_url}`;
  }

  // Пробуем найти по артикулу
  const mappedImage = imageMapping[product.article];
  if (mappedImage) {
    return `http://localhost:5001/uploads/products/${mappedImage}`;
  }

  // Возвращаем заглушку
  return '/assets/picture.png';
};
