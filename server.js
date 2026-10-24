const express = require('express');
const path = require ('path');
const bcrypt = require('bcrypt');
const {PrismaClient} = require('@prisma/client');

const app = express();
const PORT = 3000;
const prisma = new PrismaClient();

app.use(express.json());
app.use(express.static(path.join(__dirname, '/')));

app.get('/api/test', (req, res) => {
    res.json({message: 'Cервер работает! '});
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

app.post('/api/login', async (req, res) => {
    const {login, password }= req.body;

    try {
        const user = await prisma.user.findUnique({
            where: {login: login }
        });

        if (!user) {
            return res.status(401).json({message: 'Неверный логин или пароль'});
        }

        const isPasswordValid = await bcrypt.compare(password, user,password);
        if (!isPasswordValid) {
            return res.status(401).json({message: 'Неверный логин или пароль'});
        }
        res.json({
            message: 'Вход выполнен успешно!',
            role: user.role,
            login: user.login
        });
    } catch (error) {
        console.error('Ошибка при вхоже: ', error);
        res.status(500).json({message: 'Ошибка сервера'});
    }
})

app.listen(PORT, async () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    await createFirstAdmin();
}); 