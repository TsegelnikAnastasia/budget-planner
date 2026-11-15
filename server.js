require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require ('path');
const bcrypt = require('bcrypt');

const prisma= require('./config/db');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(session({
    secret: 'my_super_secret_key',
    resave: false,
    saveUninitialized:false,
    cookie: {maxAge: 60 * 60 * 1000 }
}));

app.use('/api', authRoutes);
app.use('/api/projects', projectRoutes);

app.get('/api/test', (req, res) => {
    res.json({message: 'Cервер работает! '});
});

app.get('/dashboard.html',(req,res)=>{
    if (!req.session.user)return res.redirect('/index.html');
    res.sendFile(path.join(__dirname,'public', 'dashboard.html'));
});

app.get(['/','/index.html'], (req,res)=>{
    if (req.session.user) return res.redirect('/dashboard.html');
    res.sendFile(path.join(__dirname,'public', 'index.html'));
});

app.use(express.static(path.join(__dirname, '/public')));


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

app.listen(PORT, async () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    await createFirstAdmin();
}); 

  