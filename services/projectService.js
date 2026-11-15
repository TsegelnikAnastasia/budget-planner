const prisma = require('../config/db');
const Project = require('../models/Project');
const Stage = require('../models/Stage');
const AppError = require('../utils/AppError');
const { validateStageData } = require('../utils/validators');

const SORT_COMPARATORS = {
    name: (a, b) => a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' }),
    hours: (a, b) => a.getTotalHours() - b.getTotalHours(),
    cost: (a, b) => a.getTotalCost() - b.getTotalCost()
};

async function getAllProjects({ search, sortBy, order } = {}) {
    const text = typeof search === 'string' ? search.trim() : '';
    const where = text ? { name: { contains: text, mode: 'insensitive' } } : {};

    const rows = await prisma.project.findMany({
        where,
        include: { stages: { orderBy: { id: 'asc' } } },
        orderBy: { id: 'asc' }
    });

    const projects = rows.map((row) => new Project(row));

    const comparator = SORT_COMPARATORS[sortBy];
    if (comparator) {
        const direction = order === 'desc' ? -1 : 1;
        projects.sort((a, b) => comparator(a, b) * direction);
    }
    return projects.map((project) => project.toJSON());
}

async function addStage(body) {
    const data = validateStageData(body, { withProjectName: true });

    let project = await prisma.project.findFirst({
        where: { name: { equals: data.projectName, mode: 'insensitive' } }
    });
    if (!project) {
        project = await prisma.project.create({ data: { name: data.projectName } });
    }

    const row = await prisma.stage.create({
        data: {
            projectId: project.id,
            workType: data.workType,
            employeeName: data.employeeName,
            hours: data.hours,
            hourlyRate: data.hourlyRate
        }
    });
    return new Stage(row);
}

async function updateStage(stageId, body) {
    const existing = await prisma.stage.findUnique({ where: { id: stageId } });
    if (!existing) throw new AppError('Этап не найден', 404);

    const data = validateStageData(body, { withProjectName: false });
    const row = await prisma.stage.update({ where: { id: stageId }, data });
    return new Stage(row);
}

async function deleteStage(stageId) {
    const stage = await prisma.stage.findUnique({ where: { id: stageId } });
    if (!stage) throw new AppError('Этап не найден', 404);

    return prisma.$transaction(async (tx) => {
        await tx.stage.delete({ where: { id: stageId } });
        const left = await tx.stage.count({ where: { projectId: stage.projectId } });
        if (left === 0) {
            await tx.project.delete({ where: { id: stage.projectId } });
        }
        return { projectDeleted: left === 0 };
    });
}

async function deleteProject(projectId) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new AppError('Проект не найден', 404);

    await prisma.$transaction([
        prisma.stage.deleteMany({ where: { projectId } }),
        prisma.project.delete({ where: { id: projectId } })
    ]);
}

module.exports = { getAllProjects, addStage, updateStage, deleteStage, deleteProject };
