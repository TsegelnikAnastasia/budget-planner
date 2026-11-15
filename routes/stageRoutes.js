const express = require('express');
const projectController = require('../controllers/projectController');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.put('/:id', requireAdmin, projectController.updateStage);
router.delete('/:id', requireAdmin, projectController.deleteStage);

module.exports = router;
