const prisma = require('../config/db');

async function clearUsers() {
    try {
        await prisma.user.deleteMany();
        console.log('✅ Все пользователи успешно удалены!');
    } catch (error) {
        console.error('Ошибка:', error);
    } finally {
        await prisma.$disconnect();
    }
}

clearUsers();
