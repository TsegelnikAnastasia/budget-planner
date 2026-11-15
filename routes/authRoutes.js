const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/logout', authController.logout);
router.get('/me', authController.me);

const prisma = require('../config/db');

router.get('/users', authController.getUsers);
router.delete('/users/:id', authController.deleteUser);

module.exports = router;