const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/logout', authController.logout);
router.get('/me', authController.me);

const prisma = require('../config/db');

router.get('/users', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }
    try {
        const users = await prisma.user.findMany({
            select: { id: true, login: true, role: true }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.delete('/users/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }
    const userId = parseInt(req.params.id);
    if (userId === req.session.user.id) {
        return res.status(400).json({ message: 'Вы не можете удалить самого себя' });
    }
    try {
        await prisma.user.delete({ where: { id: userId } });
        res.json({ message: 'Пользователь удален' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при удалении' });
    }
});

module.exports = router;