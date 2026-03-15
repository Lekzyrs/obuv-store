class Validators {
  static isPositiveInteger(value) {
    return Number.isInteger(value) && value > 0;
  }

  static isNonNegativeInteger(value) {
    return Number.isInteger(value) && value >= 0;
  }

  static isValidPrice(value) {
    return typeof value === "number" && value >= 0;
  }

  static isValidDiscount(value) {
    return typeof value === "number" && value >= 0 && value <= 100;
  }

  static isValidDate(value) {
    return value instanceof Date && !isNaN(value);
  }

  static isValidEmail(email) {
    const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    return re.test(email);
  }

  static isValidPhone(phone) {
    const re =
      /^(\+7|8)?[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/;
    return re.test(phone);
  }

  static isValidArticle(article) {
    const re = /^[A-Z0-9]+$/;
    return re.test(article);
  }

  static sanitizeString(str) {
    if (!str) return "";
    return str.trim().replace(/[<>]/g, "");
  }
}

module.exports = Validators;
