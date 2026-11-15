const express = require('express');
const projectController = require('../controllers/projectController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth); 

router.get('/work-types', projectController.getWorkTypes);
router.get('/', projectController.getProjects);

router.post('/', requireAdmin, projectController.addStage);
router.delete('/:id', requireAdmin, projectController.deleteProject);

module.exports = router;
