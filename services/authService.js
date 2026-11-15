const bcrypt = require('bcrypt');
const prisma = require('../config/db');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ROLE, BCRYPT_ROUNDS } = require('../config/constants');
const { validateLogin, validatePassword, validateRole } = require('../utils/validators');

async function authenticateUser(login, password) {
    if (typeof login !== 'string' || typeof password !== 'string') {
        throw new AppError('Логин и пароль обязательны');
    }
    const row = await prisma.user.findUnique({ where: { login } });
    const isValid = row && (await bcrypt.compare(password, row.password));
    if (!isValid) {
        throw new AppError('Неверный логин или пароль', 401);
    }
    return new User(row);
}

async function assertLoginFree(login, exceptId = null) {
    const existing = await prisma.user.findUnique({ where: { login } });
    if (existing && existing.id !== exceptId) {
        throw new AppError('Пользователь с таким логином уже существует', 409);
    }
}

async function createUser(login, password, role) {
    const cleanLogin = validateLogin(login);
    const cleanPassword = validatePassword(password);
    const cleanRole = validateRole(role);

    await assertLoginFree(cleanLogin);

    const hash = await bcrypt.hash(cleanPassword, BCRYPT_ROUNDS);
    const row = await prisma.user.create({
        data: { login: cleanLogin, password: hash, role: cleanRole }
    });
    return new User(row);
}

function registerUser(login, password) {
    return createUser(login, password, ROLE.USER);
}

async function getAllUsers() {
    const rows = await prisma.user.findMany({
        select: { id: true, login: true, role: true },
        orderBy: { id: 'asc' }
    });
    return rows.map((row) => new User(row));
}

async function updateUser(targetId, data, currentUserId) {
    const existing = await prisma.user.findUnique({ where: { id: targetId } });
    if (!existing) throw new AppError('Пользователь не найден', 404);

    const login = validateLogin(data.login);
    const role = validateRole(data.role);

    if (targetId === currentUserId && role !== existing.role) {
        throw new AppError('Нельзя изменить собственную роль');
    }
    await assertLoginFree(login, targetId);

    const updateData = { login, role };
    if (typeof data.password === 'string' && data.password !== '') {
        updateData.password = await bcrypt.hash(validatePassword(data.password), BCRYPT_ROUNDS);
    }

    const row = await prisma.user.update({ where: { id: targetId }, data: updateData });
    return new User(row);
}

async function deleteUserById(targetId, currentUserId) {
    if (targetId === currentUserId) {
        throw new AppError('Вы не можете удалить самого себя');
    }
    const user = await prisma.user.findUnique({ where: { id: targetId } });
    if (!user) throw new AppError('Пользователь не найден', 404);

    await prisma.user.delete({ where: { id: targetId } });
}

async function ensureDefaultAdmin() {
    const login = process.env.ADMIN_LOGIN || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';

    const existing = await prisma.user.findUnique({ where: { login } });
    if (existing) {
        console.log('Администратор уже существует в базе.');
        return;
    }
    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await prisma.user.create({ data: { login, password: hash, role: ROLE.ADMIN } });
    console.log(`Администратор создан! (логин: ${login}, пароль: ${password})`);
}

module.exports = {
    authenticateUser,
    registerUser,
    createUser,
    getAllUsers,
    updateUser,
    deleteUserById,
    ensureDefaultAdmin
};
