const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function clearUsers() {
    try {
        await prisma.user.deleteMany();
        console.log('✅ Все пользователи успешно удалены!');
    } catch (e) {
        console.error('Ошибка:', e);
    } finally {
        await prisma.$disconnect();
    }
}

clearUsers();