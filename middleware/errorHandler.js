const AppError = require('../utils/AppError');

function errorHandler(err, req, res, next) {
    if (err instanceof AppError) {
        return res.status(err.status).json({ message: err.message });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Некорректный JSON в теле запроса' });
    }
    if (err.code === 'P2002') { // Prisma: нарушено условие уникальности
        return res.status(409).json({ message: 'Запись с такими данными уже существует' });
    }
    console.error('Необработанная ошибка:', err);
    res.status(500).json({ message: 'Внутренняя ошибка сервера' });
}

module.exports = errorHandler;
