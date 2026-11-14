const projectService = require('../services/projectService');

async function getProjects(req, res) {
    if (!req.session.user) return res.status(401).json({ message: 'Вы не авторизованы' });
    
    const { search, sortBy, order } = req.query;
    
    try {
        const projects = await projectService.getAllProjects(search, sortBy, order);
        res.json(projects);
    } catch (error) {
        console.error('Ошибка при получении данных:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
}

async function createProject(req, res) {
    if (!req.session.user) return res.status(401).json({ message: 'Вы не авторизованы' });
    if (req.session.user.role !== 1) return res.status(403).json({ message: 'Только администратор может добавлять проекты' });

    const { projectName, workType, employeeName, hours, hourlyRate } = req.body;
    
    try {
        const stage = await projectService.createProject(projectName, workType, employeeName, hours, hourlyRate);
        res.json({ message: 'Данные сохранены!', stage: stage });
    } catch (error) {
        console.error('Ошибка при сохранении:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
}

async function deleteProject(req, res) {
    if (!req.session.user || req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }
    
    const projectId = parseInt(req.params.id);
    
    try {
        await projectService.deleteProject(projectId);
        res.json({ message: 'Проект удален' });
    } catch (error) {
        console.error('Ошибка при удалении:', error);
        res.status(500).json({ message: 'Ошибка при удалении' });
    }
}

async function updateStage(req, res) {
    if (!req.session.user || req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const stageId = parseInt(req.params.stageId);
    const { employeeName, hours, hourlyRate, workType } = req.body;

    try {
        const updatedStage = await projectService.updateStage(stageId, employeeName, hours, hourlyRate, workType);
        res.json({ message: 'Данные обновлены', stage: updatedStage });
    } catch (error) {
        console.error('Ошибка при обновлении:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
}

module.exports = {
    getProjects,
    createProject,
    deleteProject,
    updateStage
};