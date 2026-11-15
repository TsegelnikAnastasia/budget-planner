const authService = require('../services/authService');

async function login(req, res) {
    const { login, password } = req.body;
    try {
        const user = await authService.authenticateUser(login, password);

        req.session.user = { id: user.id, login: user.login, role: user.role };
        
        res.json({ message: 'Вход выполнен успешно!', role: user.role, login: user.login });
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
}

async function register(req, res) {
    const { login, password } = req.body;
    try {
        await authService.registerUser(login, password);
        res.status(201).json({ message: 'Регистрация успешна!' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

function logout(req, res) {
    if (req.session) {
        req.session.destroy((err) => {
            if (err) return res.status(500).json({ message: 'Не удалось выйти' });
            res.clearCookie('connect.sid');
            res.json({ success: true, message: 'Сессия завершена' });
        });
    } else res.json({ success: true });
}

function me(req, res) {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Вы не авторизованы' });
    }
    res.json({ role: req.session.user.role });
}

async function getUsers(req, res) {
    if (!req.session.user || req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }
    try {
        const users = await authService.getAllUsers();
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера' });
    }
}

async function deleteUser(req, res) {
    if (!req.session.user || req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }
    const targetUserId = parseInt(req.params.id, 10);
    try {
        await authService.deleteUserById(targetUserId, req.session.user.id);
        res.json({ message: 'Пользователь удален' });
    } catch (error) {
        res.status(400).json({ message: error.message || 'Ошибка при удалении' });
    }
}

module.exports = {
    login,
    register,
    logout,
    me,
    getUsers,
    deleteUser
};