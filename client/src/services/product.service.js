import api from "./api.service";

class ProductService {
  async getAllProducts(params = {}, options = {}) {
    try {
      console.log("Запрос товаров с параметрами:", params);

      const response = await api.get("/products", {
        params,
        signal: options.signal,
      });

      console.log("Ответ от сервера:", response.data);

      // Проверяем структуру ответа
      if (response.data && Array.isArray(response.data)) {
        // Если сервер возвращает сразу массив
        return {
          products: response.data,
          pagination: {
            currentPage: 1,
            totalPages: 1,
            totalItems: response.data.length,
          },
        };
      } else if (response.data && response.data.products) {
        // Если сервер возвращает объект с полем products
        return response.data;
      } else if (response.data && response.data.data) {
        // Если сервер возвращает объект с полем data
        return {
          products: response.data.data,
          pagination: response.data.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalItems: response.data.data.length,
          },
        };
      } else {
        console.warn("Неизвестная структура ответа:", response.data);
        return {
          products: [],
          pagination: { currentPage: 1, totalPages: 1, totalItems: 0 },
        };
      }
    } catch (error) {
      console.error("Ошибка API товаров:", error.response?.data || error);
      if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
        throw error;
      }
      throw error.response?.data || { message: "Ошибка при получении товаров" };
    }
  }

  async getProductById(id) {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error(
        "Ошибка API получения товара:",
        error.response?.data || error,
      );
      throw error.response?.data || { message: "Ошибка при получении товара" };
    }
  }

  async getCategories() {
    try {
      const response = await api.get("/references/categories");
      return response.data;
    } catch (error) {
      console.error("Ошибка получения категорий:", error);
      return [];
    }
  }

  async getSuppliers() {
    try {
      const response = await api.get("/references/suppliers");
      return response.data;
    } catch (error) {
      console.error("Ошибка получения поставщиков:", error);
      return [];
    }
  }

  async getManufacturers() {
    try {
      const response = await api.get("/references/manufacturers");
      return response.data;
    } catch (error) {
      console.error("Ошибка получения производителей:", error);
      return [];
    }
  }

  async getPickupPoints() {
    try {
      const response = await api.get("/references/pickup-points");
      return response.data;
    } catch (error) {
      console.error("Ошибка получения пунктов выдачи:", error);
      return [];
    }
  }

  async createProduct(productData) {
    try {
      const response = await api.post("/products", productData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Ошибка при создании товара" };
    }
  }

  async updateProduct(id, productData) {
    try {
      const response = await api.put(`/products/${id}`, productData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Ошибка при обновлении товара" };
    }
  }

  async deleteProduct(id) {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Ошибка при удалении товара" };
    }
  }

  async uploadProductImage(id, file) {
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await api.post(`/products/${id}/image`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || { message: "Ошибка при загрузке изображения" }
      );
    }
  }
}

// eslint-disable-next-line import/no-anonymous-default-export
export default new ProductService();
