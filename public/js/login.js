const LOGIN_REGEX = /^[a-zA-Z0-9]{3,20}$/;
const PASSWORD_REGEX = /^(?=.*\d).{6,64}$/;

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('auth-form');
    const title = document.getElementById('form-title');
    const submitBtn = document.getElementById('auth-btn');
    const toggleText = document.getElementById('toggle-text');
    const toggleLink = document.getElementById('toggle-auth-link');
    const loginInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const eyeBtn = document.getElementById('toggle-password');

    let isLoginMode = true;

    eyeBtn.addEventListener('click', () => {
        const isHidden = passwordInput.type === 'password';
        passwordInput.type = isHidden ? 'text' : 'password';
        eyeBtn.textContent = isHidden ? '🙈' : '👁️';
    });

    function setMode(loginMode) {
        isLoginMode = loginMode;
        title.textContent = loginMode ? 'Авторизация' : 'Регистрация';
        submitBtn.textContent = loginMode ? 'Войти в систему' : 'Создать аккаунт';
        toggleText.textContent = loginMode ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?';
        toggleLink.textContent = loginMode ? 'Зарегистрироваться' : 'Войти';
        form.reset();
    }

    toggleLink.addEventListener('click', (event) => {
        event.preventDefault();
        setMode(!isLoginMode);
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const login = loginInput.value.trim();
        const password = passwordInput.value;

        if (!isLoginMode) {
            if (!LOGIN_REGEX.test(login)) {
                return showToast('Логин: от 3 до 20 символов (латиница и цифры)', 'error');
            }
            if (!PASSWORD_REGEX.test(password)) {
                return showToast('Пароль: от 6 до 64 символов, минимум одна цифра', 'error');
            }
        }

        try {
            const url = isLoginMode ? '/api/login' : '/api/register';
            await apiRequest(url, { method: 'POST', body: { login, password } });

            if (isLoginMode) {
                window.location.href = '/dashboard.html';
            } else {
                setMode(true);
                showToast('Регистрация успешна! Теперь вы можете войти.');
            }
        } catch (error) {
            showToast(error.message, 'error');
        }
    });
});
