
document.addEventListener('DOMContentLoaded', function () {
    const togglePasswordBtn = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');

    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener('click', function () {
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                togglePasswordBtn.textContent = '🙈';
            } else {
                passwordInput.type = 'password';
                togglePasswordBtn.textContent = '👁️';
            }
        });
    }
    const authForm = document.getElementById('auth-form');
    const formTitle = document.getElementById('form-title');
    const authBtn = document.getElementById('auth-btn');
    const toggleLink = document.getElementById('toggle-auth-link');
    const toggleText = document.getElementById('toggle-text');

    let isLoginMode = true; 

    if (toggleLink) {
        toggleLink.addEventListener('click', function (e) {
            e.preventDefault();
            isLoginMode = !isLoginMode; 

            if (isLoginMode) {
                formTitle.textContent = 'Авторизация';
                authBtn.textContent = 'Войти в систему';
                toggleText.textContent = 'Ещё нет аккаунта?';
                toggleLink.textContent = 'Зарегистрироваться';
            } else {
                formTitle.textContent = 'Регистрация';
                authBtn.textContent = 'Создать аккаунт';
                toggleText.textContent = 'Уже есть аккаунт?';
                toggleLink.textContent = 'Войти';
            }
            authForm.reset();
        });
    }

    if (authForm) {
        authForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const usernameInput = document.getElementById('username').value;
            const passwordInput = document.getElementById('password').value;

            if (!isLoginMode) {
                const loginRegex = /^[a-zA-Z0-9]{3,}$/;
                const passwordRegex = /^(?=.*\d).{6,}$/;

                if (!loginRegex.test(usernameInput)) {
                    alert('Логин должен содержать минимум 3 символа (латиница и цифры)');
                    return;
                }

                if (!passwordRegex.test(passwordInput)) {
                    alert('Пароль должен быть не короче 6 символов и содержать хотя бы одну цифру');
                    return;
                }
            }

            const url = isLoginMode ? '/api/login' : '/api/register';

            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        login: usernameInput,
                        password: passwordInput
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    if (isLoginMode) {
                         window.location.href = '/dashboard.html';
                    } else {
                        alert('Регистрация успешна! Теперь вы можете войти.');
                        toggleLink.click(); // Автоматически кликаем, чтобы вернуться на форму входа
                    }
                } else {
                    alert(data.message || 'Ошибка обработки запроса');
                }
            } catch (error) {
                console.error('Ошибка сети:', error);
                alert('Ошибка соединения с сервером');
            }
        });
    }
});
