const express = require('express');
const prisma = require('../config/db');
const router = express.Router();

router.get('/', async (req, res) => {
    if (!req.session.user) return res.status(401).json({ message: 'Вы не авторизованы' });
    const { search, sortBy, order } = req.query;

    try {
        let whereCondition = {};
        if (search) {
            whereCondition = { name: { contains: search, mode: 'insensitive' } };
        }

        let projects = await prisma.project.findMany({
            where: whereCondition,
            include: { stages: { orderBy: { id: 'asc' } } }
        });

        if (sortBy) {
            const sortOrder = order === 'desc' ? -1 : 1;
            projects.sort((a, b) => {
                const aHours = a.stages.reduce((sum, stage) => sum + stage.hours, 0);
                const bHours = b.stages.reduce((sum, stage) => sum + stage.hours, 0);
                const aCost = a.stages.reduce((sum, stage) => sum + (stage.hours * stage.hourlyRate), 0);
                const bCost = b.stages.reduce((sum, stage) => sum + (stage.hours * stage.hourlyRate), 0);

                if (sortBy === 'projectName') {
                    return a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' }) * sortOrder;
                } else if (sortBy === 'hours') {
                    return (aHours - bHours) * sortOrder;
                } else if (sortBy === 'hourlyRate') {
                    return (aCost - bCost) * sortOrder;
                }
                return 0;
            });
        }

        res.json(projects);
    } catch (error) {
            console.error('Ошибка при получении данных:', error);
            res.status(500).json({ message: 'Ошибка сервера' });
        }
});

router.post('/', async (req, res) => {
    if (!req.session.user) return res.status(401).json({ message: 'Вы не авторизованы' });
    if (req.session.user.role !== 1) return res.status(403).json({ message: 'Только администратор может добавлять проекты' });

    const { projectName, workType, employeeName, hours, hourlyRate } = req.body;
    try {
        let project = await prisma.project.findFirst({ where: { name: projectName } });
        if (!project) {
            project = await prisma.project.create({ data: { name: projectName } });
        }
        const stage = await prisma.stage.create({
            data: {
                projectId: project.id,
                workType: workType,
                employeeName: employeeName,
                hours: Number(hours),
                hourlyRate: Number(hourlyRate)
            }
        });
        res.json({ message: 'Данные сохранены!', stage: stage });
    } catch (error) {
        console.error('Ошибка при сохранении:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

module.exports = router;