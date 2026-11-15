require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const stageRoutes = require('./routes/stageRoutes');
const errorHandler = require('./middleware/errorHandler');
const { ensureDefaultAdmin } = require('./services/authService');
const { SESSION_MAX_AGE_MS } = require('./config/constants');

if (!process.env.SESSION_SECRET) {
    console.error('Ошибка: в файле .env не задана переменная SESSION_SECRET');
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: SESSION_MAX_AGE_MS, httpOnly: true, sameSite: 'lax' }
}));


app.use('/api', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/stages', stageRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'Маршрут не найден' }));

app.get('/dashboard.html', (req, res) => {
    if (!req.session.user) return res.redirect('/index.html');
    res.sendFile(path.join(PUBLIC_DIR, 'dashboard.html'));
});

app.get(['/', '/index.html'], (req, res) => {
    if (req.session.user) return res.redirect('/dashboard.html');
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.use(express.static(PUBLIC_DIR));

app.use(errorHandler);

app.listen(PORT, async () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    try {
        await ensureDefaultAdmin();
    } catch (error) {
        console.error('Не удалось создать администратора (запущена ли база данных?):', error.message);
    }
});
