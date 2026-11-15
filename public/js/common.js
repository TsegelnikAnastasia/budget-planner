async function apiRequest(url, { method = 'GET', body } = {}) {
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body !== undefined) options.body = JSON.stringify(body);

    const response = await fetch(url, options);

    let data = {};
    try {
        data = await response.json();
    } catch (error) {
        
    }

    if (response.status === 401 && !url.endsWith('/login')) {
        window.location.href = '/index.html';
        throw new Error(data.message || 'Сессия истекла');
    }
    if (!response.ok) {
        throw new Error(data.message || 'Ошибка выполнения запроса');
    }
    return data;
}

function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.append(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message; // textContent, а не innerHTML — защита от XSS
    container.append(toast);
    setTimeout(() => toast.remove(), 4000);
}
