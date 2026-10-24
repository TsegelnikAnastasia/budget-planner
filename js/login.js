document.addEventListener('DOMContentLoaded', function () {
    console.log('Скрипт входа загружен!'); // Проверка в консоли

    const form = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');

    form.addEventListener('submit', async function (event) {
        event.preventDefault(); 
        console.log('Форма отправлена!'); // Проверка в консоли

        const login = document.getElementById('login').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ login: login, password: password })
            });

            const data = await response.json();
            console.log('Ответ сервера:', data); // Проверка в консоли

            if (response.ok) {
                localStorage.setItem('userRole', data.role);
                localStorage.setItem('userLogin', data.login);
                window.location.href = 'dashboard.html';
            } else {
                errorMessage.textContent = data.message;
            }
        } catch (error) {
            console.error('Ошибка:', error);
            errorMessage.textContent = 'Сервер недоступен';
        }
    });
});