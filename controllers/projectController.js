const projectService = require('../services/projectService');
const { WORK_TYPES } = require('../config/constants');
const { parseId } = require('../utils/validators');

function getWorkTypes(req, res) {
    res.json(WORK_TYPES);
}

async function getProjects(req, res) {
    const projects = await projectService.getAllProjects(req.query);
    res.json(projects);
}

async function addStage(req, res) {
    const stage = await projectService.addStage(req.body ?? {});
    res.status(201).json({ message: 'Этап работ добавлен', stage: stage.toJSON() });
}

async function deleteProject(req, res) {
    await projectService.deleteProject(parseId(req.params.id));
    res.json({ message: 'Проект удалён' });
}

async function updateStage(req, res) {
    const stage = await projectService.updateStage(parseId(req.params.id), req.body ?? {});
    res.json({ message: 'Этап обновлён', stage: stage.toJSON() });
}

async function deleteStage(req, res) {
    const { projectDeleted } = await projectService.deleteStage(parseId(req.params.id));
    const message = projectDeleted
        ? 'Этап удалён. Это был последний этап, поэтому проект тоже удалён'
        : 'Этап удалён';
    res.json({ message });
}

module.exports = { getWorkTypes, getProjects, addStage, deleteProject, updateStage, deleteStage };
