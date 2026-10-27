const session = require('express-session');
const express = require('express');
const path = require ('path');
const bcrypt = require('bcrypt');
const {PrismaClient} = require('@prisma/client');

const app = express();
const PORT = 3000;
const prisma = new PrismaClient();

app.use(express.json());

app.use(session({
    secret: 'my_super_secret_key',
    resave: false,
    saveUninitialized:false,
    cookie: {maxAge: 60 * 60 * 1000 }
}));


app.get('/api/test', (req, res) => {
    res.json({message: 'Cервер работает! '});
});

app.get('/api/me', (req, res) => {
        if (!req.session.user) {
            return res.status(401).json({ message: 'Вы не авторизованы' });
        }
        res.json({ role: req.session.user.role });
});

app.post('/api/login', async (req, res) => {
    
    const {login, password } = req.body;

    try {
        const user = await prisma.user.findUnique({
            where : {login: login}
        });
        if (!user) {
            return res.status(401).json({message: 'Неверный логин или пароль '});
        }
        const isPasswordValid=await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({message: 'Неверный логин или пароль'});
        }

        req.session.user ={
            id: user.id,
            login: user.login,
            role: user.role
        };

        res.json({
            message: 'Вход выполнен успешно!', 
            role: user.role,
            login: user.login
        });
    } catch(error){
        console.error('Ошибка при входе: ', error);
        res.status(500).json({
            message: 'Ошибка сервера' });
    }
});


app.post('/api/register', async (req, res) => {
    const { login, password } = req.body;
    if (!login || !password) return res.status(400).json({ message: 'Введите логин и пароль' });

    try {
        const existingUser = await prisma.user.findUnique({ where: { login } });
        if (existingUser) return res.status(400).json({ message: 'Этот логин уже занят' });

        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.create({
            data: { login, password: hashedPassword, role: 0 }
        });
        res.status(201).json({ message: 'Регистрация успешна!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

app.post('/api/projects', async (req, res) => {
    if (!req.session.user) return res.status(401).json ({message: 'Вы не авторизованы'});
     if (req.session.user.role !== 1) {
        return res.status(403).json({ message: 'Доступ запрещен. Только администратор может добавлять проекты.' });
    }
    const { projectName, workType, employeeName, hours, hourlyRate} = req.body;
    try {
        let project = await prisma.project.findFirst({
            where : { name: projectName}
        });
        if (!project){
            project = await prisma.project.create({
                data: { name: projectName}
            });
        }
        const stage = await prisma.stage.create({
            data:{
                projectId: project.id,
                workType: workType,
                employeeName: employeeName,
                hours: Number(hours),
                hourlyRate: Number(hourlyRate)
            }
        });
        res.json({message: 'Данные успешно сохранены в базу!', stage: stage});
    } catch(error){
        console.error('Ошибка при срхранении: ', error);
        res.status(500).json({message: 'Ошибка сервера'});
    }
});


app.get('/api/projects', async (req, res) => {
    if (!req.session.user) return res.status(401).json({ message: 'Вы не авторизованы' });
    const { search, sortBy, order } = req.query;

    try {
        let whereCondition = {};
        if (search) {
            whereCondition = {
                name: { contains: search, mode: 'insensitive' }
            };
        }

        let projects = await prisma.project.findMany({
            where: whereCondition,
            include: {
                stages: { orderBy: { id: 'asc' } }
            }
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

async function createFirstAdmin(){
    try{
        const existingAdmin = await prisma.user.findUnique({
            where: {login: 'admin'}
        });
        if (!existingAdmin){
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await prisma.user.create({
                data: {
                    login: 'admin',
                    password: hashedPassword,
                    role: 1
                }
            });
            console.log('Администратор создан! (логин: admin, пароль: admin123)');
        } else {
            console.log('Администратор уже существует в базе.');
        }
    } catch (error) {
        console.error('Ошибка при создании админа:', error);
    }
}

app.post('/api/logout', (req, res) => {
    if (req.session){
        req.session.destroy((err) => {
            if (err) {
                console.error('Ошибка при удалении сессии: ', err);
                return res.status(500).json({message: 'Не удалось выйти из системы.'});
            }
            res.clearCookie('connect.sid');
            res.json({success: true, message: 'Сессия успешно завершена'});
        });
    } else res.json({success: true});
});

app.get('/dashboard.html',(req,res)=>{
    if (!req.session.user)return res.redirect('/index.html');
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get(['/','/index.html'], (req,res)=>{
    if (req.session.user) return res.redirect('/dashboard.html');
    res.sendFile(path.join(__dirname,'index.html'));
});

app.use(express.static(path.join(__dirname, '/')));

app.listen(PORT, async () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    await createFirstAdmin();
}); 