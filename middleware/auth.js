const AppError = require('../utils/AppError');
const { ROLE } = require('../config/constants');

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return next(new AppError('Вы не авторизованы', 401));
    }
    next();
}

function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return next(new AppError('Вы не авторизованы', 401));
    }
    if (req.session.user.role !== ROLE.ADMIN) {
        return next(new AppError('Доступ запрещён: нужны права администратора', 403));
    }
    next();
}

module.exports = { requireAuth, requireAdmin };
