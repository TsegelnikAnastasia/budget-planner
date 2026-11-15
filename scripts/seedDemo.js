require('dotenv').config();
const bcrypt = require('bcrypt');
const prisma = require('../config/db');
const { BCRYPT_ROUNDS } = require('../config/constants');

const DEMO_PROJECTS = [
    {
        name: 'Интернет-магазин',
        stages: [
            ['requirements', 'Иванов И.И.', 40, 25],
            ['requirements', 'Петрова А.С.', 20, 30],
            ['architecture', 'Сидоров П.П.', 30, 40],
            ['implementation', 'Козлов Д.А.', 120, 35],
            ['implementation', 'Смирнова Е.В.', 100, 35],
            ['implementation', 'Козлов Д.А.', 40, 35],
            ['testing', 'Орлова Н.К.', 50, 20]
        ]
    },
    {
        name: 'Мобильное приложение',
        stages: [
            ['requirements', 'Иванов И.И.', 16, 25],
            ['architecture', 'Сидоров П.П.', 24, 40],
            ['implementation', 'Волков С.С.', 80, 30]
        ]
    },
    {
        name: 'Сайт-визитка',
        stages: [
            ['implementation', 'Козлов Д.А.', 10, 35],
            ['testing', 'Орлова Н.К.', 5, 20]
        ]
    }
];

async function seed() {
    try {
        const userExists = await prisma.user.findUnique({ where: { login: 'user1' } });
        if (!userExists) {
            const password = await bcrypt.hash('user123', BCRYPT_ROUNDS);
            await prisma.user.create({ data: { login: 'user1', password, role: 0 } });
            console.log('Создан пользователь user1 / user123');
        }

        for (const demo of DEMO_PROJECTS) {
            const exists = await prisma.project.findFirst({ where: { name: demo.name } });
            if (exists) {
                console.log(`Проект «${demo.name}» уже есть — пропускаю`);
                continue;
            }
            await prisma.project.create({
                data: {
                    name: demo.name,
                    stages: {
                        create: demo.stages.map(([workType, employeeName, hours, hourlyRate]) => ({
                            workType, employeeName, hours, hourlyRate
                        }))
                    }
                }
            });
            console.log(`Создан проект «${demo.name}»`);
        }
    } catch (error) {
        console.error('Ошибка заполнения БД:', error);
    } finally {
        await prisma.$disconnect();
    }
}

seed();
