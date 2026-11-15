const authService = require('../services/authService');
const { parseId } = require('../utils/validators');

function regenerateSession(req) {
    return new Promise((resolve, reject) => {
        req.session.regenerate((err) => (err ? reject(err) : resolve()));
    });
}

function destroySession(req) {
    return new Promise((resolve, reject) => {
        req.session.destroy((err) => (err ? reject(err) : resolve()));
    });
}

async function login(req, res) {
    const { login, password } = req.body ?? {};
    const user = await authService.authenticateUser(login, password);

    await regenerateSession(req);
    req.session.user = user.toPublic();

    res.json({ message: 'Вход выполнен успешно!', ...user.toPublic() });
}

async function register(req, res) {
    const { login, password } = req.body ?? {};
    await authService.registerUser(login, password);
    res.status(201).json({ message: 'Регистрация успешна!' });
}

async function logout(req, res) {
    await destroySession(req);
    res.clearCookie('connect.sid');
    res.json({ message: 'Сессия завершена' });
}

function me(req, res) {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Вы не авторизованы' });
    }
    res.json(req.session.user);
}

async function getUsers(req, res) {
    const users = await authService.getAllUsers();
    res.json(users.map((user) => user.toPublic()));
}

async function createUser(req, res) {
    const { login, password, role } = req.body ?? {};
    const user = await authService.createUser(login, password, role);
    res.status(201).json({ message: 'Пользователь добавлен', user: user.toPublic() });
}

async function updateUser(req, res) {
    const targetId = parseId(req.params.id);
    const user = await authService.updateUser(targetId, req.body ?? {}, req.session.user.id);

    if (targetId === req.session.user.id) {
        req.session.user = user.toPublic();
    }
    res.json({ message: 'Данные пользователя обновлены', user: user.toPublic() });
}

async function deleteUser(req, res) {
    const targetId = parseId(req.params.id);
    await authService.deleteUserById(targetId, req.session.user.id);
    res.json({ message: 'Пользователь удалён' });
}

module.exports = { login, register, logout, me, getUsers, createUser, updateUser, deleteUser };
