const bcrypt = require('bcrypt');
const prisma = require('../config/db'); 

async function authenticateUser(login, password) {
    const user = await prisma.user.findUnique({ where: { login } });
    
    if (!user) {
        throw new Error('Неверный логин или пароль'); 
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
        throw new Error('Неверный логин или пароль');
    }

    return user; 
}

async function registerUser(login, password) {
    if (!login || !password) {
        throw new Error('Логин и пароль обязательны');
    }

    const loginRegex = /^[a-zA-Z0-9]{3,}$/;
    if (!loginRegex.test(login)) {
        throw new Error('Логин должен содержать минимум 3 символа (латиница и цифры)');
    }

    const passwordRegex = /^(?=.*\d).{6,}$/;
    if (!passwordRegex.test(password)) {
        throw new Error('Пароль должен быть не короче 6 символов и содержать хотя бы одну цифру');
    }

    const existingUser = await prisma.user.findUnique({ where: { login } });
    if (existingUser) {
        throw new Error('Пользователь с таким логином уже существует');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
        data: { login, password: hashedPassword, role: 0 }
    });

    return newUser;
}

async function getAllUsers() {
    return await prisma.user.findMany({
        select: { id: true, login: true, role: true },
        orderBy: { id: 'asc' }
    });
}

async function deleteUserById(targetUserId, currentUserId) {
    if (Number.isNaN(targetUserId)) {
        throw new Error('Некорректный ID пользователя');
    }
    if (targetUserId === currentUserId) {
        throw new Error('Вы не можете удалить самого себя');
    }
    const user = await prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) {
        throw new Error('Пользователь не найден');
    }
    await prisma.user.delete({ where: { id: targetUserId } });
}

module.exports = {
    authenticateUser,
    registerUser,
    getAllUsers,
    deleteUserById
};