const prisma = require('../config/db');

async function getAllProjects(search, sortBy, order) {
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
    return projects;
}

async function createProject(projectName, workType, employeeName, hours, hourlyRate) {
    let project = await prisma.project.findFirst({ where: { name: projectName } });
    if (!project) {
        project = await prisma.project.create({ data: { name: projectName } });
    }
    return await prisma.stage.create({
        data: {
            projectId: project.id,
            workType: workType,
            employeeName: employeeName,
            hours: Number(hours),
            hourlyRate: Number(hourlyRate)
        }
    });
}

async function deleteProject(projectId) {
    await prisma.stage.deleteMany({ where: { projectId: projectId } });
    return await prisma.project.delete({ where: { id: projectId } });
}

async function updateStage(stageId, employeeName, hours, hourlyRate, workType) {
    return await prisma.stage.update({
        where: { id: stageId },
        data: {
            employeeName: employeeName,
            hours: Number(hours),
            hourlyRate: Number(hourlyRate),
            workType: workType
        }
    });
}

module.exports = {
    getAllProjects,
    createProject,
    deleteProject,
    updateStage
};