const checkRole = allowedRoles => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Неавторизованный доступ.',
      });
    }

    const userRole = req.user.role?.name;

    if (!userRole) {
      return res.status(403).json({
        message: 'Роль пользователя не определена.',
      });
    }

    if (allowedRoles.includes(userRole)) {
      next();
    } else {
      return res.status(403).json({
        message: 'Доступ запрещен. Недостаточно прав.',
      });
    }
  };
};

const isAdmin = checkRole(['Администратор']);
const isManager = checkRole(['Менеджер', 'Администратор']);
const isClient = checkRole([
  'Авторизированный клиент',
  'Менеджер',
  'Администратор',
]);

module.exports = {
  checkRole,
  isAdmin,
  isManager,
  isClient,
  isAdminOrManager: checkRole(['Администратор', 'Менеджер']),
};
