const express = require('express');
const path = require ('path');
const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, '/')));
app.get('/api/test', (req, res) => {
    res.json({message: 'Cервер работает! '});
});
app.listen(PORT,() => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});