import api from './api.service';

class OrderService {
  async getAllOrders(params = {}) {
    try {
      const response = await api.get('/orders', { params });
      return response.data;
    } catch (error) {
      console.error('Ошибка API заказов:', error.response?.data || error);
      throw error.response?.data || { message: 'Ошибка при получении заказов' };
    }
  }

  async getOrderById(id) {
    try {
      const response = await api.get(`/orders/${id}`);
      return response.data;
    } catch (error) {
      console.error('Ошибка API заказа:', error.response?.data || error);
      throw error.response?.data || { message: 'Ошибка при получении заказа' };
    }
  }

  async getOrderItems(id) {
    try {
      const response = await api.get(`/orders/${id}/items`);
      return response.data;
    } catch (error) {
      console.error(
        'Ошибка API получения позиций заказа:',
        error.response?.data || error,
      );
      throw (
        error.response?.data || {
          message: 'Ошибка при получении позиций заказа',
        }
      );
    }
  }

  async createOrder(orderData) {
    try {
      console.log(
        '📤 Отправка данных на создание заказа:',
        JSON.stringify(orderData, null, 2),
      );

      const response = await api.post('/orders', orderData);

      console.log('✅ Заказ успешно создан:', response.data);
      return response.data;
    } catch (error) {
      console.error(
        '❌ Ошибка API создания заказа:',
        error.response?.data || error,
      );
      if (error.response?.data) {
        console.error('Детали ошибки:', error.response.data);
      }
      throw error.response?.data || { message: 'Ошибка при создании заказа' };
    }
  }

  async updateOrder(id, orderData) {
    try {
      console.log(
        '📤 Отправка данных на обновление заказа:',
        JSON.stringify(orderData, null, 2),
      );

      const response = await api.put(`/orders/${id}`, orderData);

      console.log('✅ Заказ успешно обновлен:', response.data);
      return response.data;
    } catch (error) {
      console.error(
        '❌ Ошибка API обновления заказа:',
        error.response?.data || error,
      );
      if (error.response?.data) {
        console.error('Детали ошибки:', error.response.data);
      }
      throw error.response?.data || { message: 'Ошибка при обновлении заказа' };
    }
  }

  async deleteOrder(id) {
    try {
      const response = await api.delete(`/orders/${id}`);
      return response.data;
    } catch (error) {
      console.error(
        'Ошибка API удаления заказа:',
        error.response?.data || error,
      );
      throw error.response?.data || { message: 'Ошибка при удалении заказа' };
    }
  }
}

// eslint-disable-next-line import/no-anonymous-default-export
export default new OrderService();
