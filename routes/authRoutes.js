const express = require('express');
const bcrypt = require('bcrypt');
const prisma = require('../config/db'); 
const router = express.Router();

router.post('/login', async (req, res) => {
    const { login, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { login: login } });
        if (!user) return res.status(401).json({ message: 'Неверный логин или пароль' });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) return res.status(401).json({ message: 'Неверный логин или пароль' });

        req.session.user = { id: user.id, login: user.login, role: user.role };
        res.json({ message: 'Вход выполнен успешно!', role: user.role, login: user.login });
    } catch (error) {
        console.error('Ошибка при входе:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.post('/register', async (req, res) => {
    const { login, password } = req.body;
    if (!login || !password) return res.status(400).json({ message: 'Логин и пароль обязательны' });

    try {
        const existingUser = await prisma.user.findUnique({ where: { login: login } });
        if (existingUser) return res.status(400).json({ message: 'Пользователь с таким логином уже существует' });

        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.create({
            data: { login: login, password: hashedPassword, role: 0 }
        });

        res.status(201).json({ message: 'Регистрация успешна!' });
    } catch (error) {
        console.error('Ошибка при регистрации:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.post('/logout', (req, res) => {
    if (req.session) {
        req.session.destroy((err) => {
            if (err) return res.status(500).json({ message: 'Не удалось выйти' });
            res.clearCookie('connect.sid');
            res.json({ success: true, message: 'Сессия завершена' });
        });
    } else res.json({ success: true });
});

router.get('/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Вы не авторизованы' });
    }
    res.json({ role: req.session.user.role });
});

// Получение списка всех пользователей 
router.get('/users', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }
    try {
        // Берем всех пользователей, но не отдаем их пароли
        const users = await prisma.user.findMany({
            select: { id: true, login: true, role: true }
        });
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

//  Удаление пользователя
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
        console.error(error);
        res.status(500).json({ message: 'Ошибка при удалении' });
    }
});

module.exports = router;