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

module.exports = {
    authenticateUser,
    registerUser
};