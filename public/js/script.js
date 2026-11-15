const ROLE_ADMIN = 1;
const SEARCH_DEBOUNCE_MS = 300;

const state = { user: null, workTypes: {} };

const $ = (id) => document.getElementById(id);
const isAdmin = () => state.user !== null && state.user.role === ROLE_ADMIN;

function el(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== '') node.textContent = text;
    return node;
}

function button(text, className, onClick) {
    const btn = el('button', `btn btn-small ${className}`, text);
    btn.type = 'button';
    btn.addEventListener('click', onClick);
    return btn;
}

function formatMoney(value) {
    return `${value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} руб.`;
}

async function run(action) {
    try {
        await action();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function openModal(id) { $(id).hidden = false; }
function closeModal(id) { $(id).hidden = true; }
function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((modal) => { modal.hidden = true; });
}

async function loadProjects() {
    const params = new URLSearchParams();
    const search = $('search-input').value.trim();
    if (search) params.set('search', search);
    if ($('sort-select').value) {
        params.set('sortBy', $('sort-select').value);
        params.set('order', $('order-select').value);
    }

    const projects = await apiRequest(`/api/projects?${params}`);
    const list = $('projects-list');
    list.replaceChildren();

    if (projects.length === 0) {
        list.append(el('p', 'muted', search ? 'По вашему запросу ничего не найдено' : 'Проектов пока нет'));
    }
    projects.forEach((project) => list.append(renderProject(project)));

    if (!search) {
        $('project-names').replaceChildren(...projects.map((project) => {
            const option = document.createElement('option');
            option.value = project.name;
            return option;
        }));
    }
}

function renderProject(project) {
    const card = el('article', 'project-item');

    const head = el('div', 'project-head');
    head.append(el('h3', '', project.name));
    if (isAdmin()) {
        head.append(button('Удалить проект', 'btn-danger', () => deleteProject(project)));
    }
    card.append(head);

    const summary = el('div', 'summary');
    summary.append(summaryRow('Общее количество часов:', `${project.totalHours} ч.`));
    summary.append(summaryRow('Задействовано специалистов:', String(project.specialistsCount)));
    card.append(summary);

    const total = el('div', 'total-box');
    total.append(el('span', '', 'Итоговая стоимость проекта:'));
    total.append(el('strong', '', formatMoney(project.totalCost)));
    card.append(total);

    card.append(el('h4', '', 'Виды работ'));
    const typeList = el('ul', 'worktype-list');
    project.workTypes.forEach((type) => {
        const item = el('li');
        item.append(el('strong', '', `${type.label}: `));
        item.append(document.createTextNode(
            `специалистов — ${type.specialistsCount} (${type.specialists.join(', ')}); ` +
            `часов — ${type.hours}; стоимость этапа — ${formatMoney(type.cost)}`
        ));
        typeList.append(item);
    });
    card.append(typeList);

    card.append(renderStagesDetails(project));
    card.append(renderCommercialDetails(project.commercial));
    return card;
}

function summaryRow(label, value) {
    const row = el('div', 'summary-row');
    row.append(el('span', '', label));
    row.append(el('strong', '', value));
    return row;
}

function renderStagesDetails(project) {
    const details = el('details');
    details.append(el('summary', '', 'Все этапы и сотрудники'));

    const wrap = el('div', 'table-wrap');
    const table = el('table', 'stage-table');

    const headers = ['Вид работ', 'Сотрудник', 'Часы', 'Ставка', 'Стоимость'];
    if (isAdmin()) headers.push('Действия');
    const headRow = el('tr');
    headers.forEach((text) => headRow.append(el('th', '', text)));
    const head = el('thead');
    head.append(headRow);
    table.append(head);

    const body = el('tbody');
    project.stages.forEach((stage) => {
        const row = el('tr');
        [stage.workTypeLabel, stage.employeeName, String(stage.hours),
            formatMoney(stage.hourlyRate), formatMoney(stage.cost)]
            .forEach((text) => row.append(el('td', '', text)));

        if (isAdmin()) {
            const actions = el('td', 'actions');
            actions.append(button('Изменить', 'btn-warning', () => openEditModal(project, stage)));
            actions.append(button('Удалить', 'btn-danger', () => deleteStage(stage)));
            row.append(actions);
        }
        body.append(row);
    });
    table.append(body);
    wrap.append(table);
    details.append(wrap);
    return details;
}

function renderCommercialDetails(commercial) {
    const percent = (rate) => `${Math.round(rate * 100)}%`;
    const details = el('details');
    details.append(el('summary', '', 'Расчёт для заказчика (накладные, риски, НДС)'));

    const box = el('div', 'summary');
    box.append(summaryRow('ФОТ (себестоимость работ):', formatMoney(commercial.baseCost)));
    box.append(summaryRow(`Накладные расходы (${percent(commercial.rates.OVERHEAD)}):`, formatMoney(commercial.overheads)));
    box.append(summaryRow(`Буфер на риски (${percent(commercial.rates.RISK_BUFFER)}):`, formatMoney(commercial.riskBuffer)));
    box.append(summaryRow(`НДС (${percent(commercial.rates.VAT)}):`, formatMoney(commercial.vat)));
    box.append(summaryRow('Итого для заказчика:', formatMoney(commercial.total)));
    details.append(box);
    return details;
}

async function deleteProject(project) {
    const question = `Вы действительно хотите удалить проект «${project.name}»? Будут удалены все его этапы.`;
    if (!confirm(question)) return;
    await run(async () => {
        const data = await apiRequest(`/api/projects/${project.id}`, { method: 'DELETE' });
        showToast(data.message);
        await loadProjects();
    });
}

async function deleteStage(stage) {
    const question = `Вы действительно хотите удалить этап «${stage.workTypeLabel} — ${stage.employeeName}»?`;
    if (!confirm(question)) return;
    await run(async () => {
        const data = await apiRequest(`/api/stages/${stage.id}`, { method: 'DELETE' });
        showToast(data.message);
        await loadProjects();
    });
}

function openEditModal(project, stage) {
    $('edit-project-name').textContent = `Проект: ${project.name}`;
    $('edit-stage-id').value = stage.id;
    $('edit-worktype').value = stage.workType;
    $('edit-employee').value = stage.employeeName;
    $('edit-hours').value = stage.hours;
    $('edit-rate').value = stage.hourlyRate;
    openModal('edit-modal');
}

async function openUsersModal() {
    resetUserForm();
    openModal('users-modal');
    await run(loadUsers);
}

async function loadUsers() {
    const users = await apiRequest('/api/users');
    const list = $('users-list');
    list.replaceChildren();

    users.forEach((user) => {
        const row = el('div', 'user-row');
        const roleName = user.role === ROLE_ADMIN ? 'Администратор' : 'Пользователь';
        row.append(el('span', '', `${user.login} (${roleName})`));

        const actions = el('div', 'actions');
        actions.append(button('Изменить', 'btn-warning', () => startEditUser(user)));
        const deleteBtn = button('Удалить', 'btn-danger', () => deleteUser(user));
        if (user.id === state.user.id) {
            deleteBtn.disabled = true;
            deleteBtn.title = 'Нельзя удалить самого себя';
        }
        actions.append(deleteBtn);
        row.append(actions);
        list.append(row);
    });
}

function startEditUser(user) {
    $('user-form-title').textContent = `Изменение пользователя «${user.login}»`;
    $('user-id').value = user.id;
    $('user-login').value = user.login;
    $('user-password').value = '';
    $('user-password').placeholder = 'Оставьте пустым, чтобы не менять';
    $('user-password').required = false;
    $('user-role').value = user.role;
    $('user-role').disabled = user.id === state.user.id; 
    $('user-submit-btn').textContent = 'Сохранить';
    $('user-cancel-btn').hidden = false;
}

function resetUserForm() {
    $('user-form').reset();
    $('user-id').value = '';
    $('user-form-title').textContent = 'Добавить пользователя';
    $('user-password').placeholder = '';
    $('user-password').required = true; 
    $('user-role').disabled = false;
    $('user-submit-btn').textContent = 'Добавить';
    $('user-cancel-btn').hidden = true;
}

async function deleteUser(user) {
    if (!confirm(`Вы действительно хотите удалить пользователя «${user.login}»?`)) return;
    await run(async () => {
        const data = await apiRequest(`/api/users/${user.id}`, { method: 'DELETE' });
        showToast(data.message);
        await loadUsers();
    });
}

function bindEvents() {
    $('project-form').addEventListener('submit', (event) => {
        event.preventDefault();
        run(async () => {
            const data = await apiRequest('/api/projects', {
                method: 'POST',
                body: {
                    projectName: $('project-name').value,
                    workType: $('work-type').value,
                    employeeName: $('employee-name').value,
                    hours: $('hours').value,
                    hourlyRate: $('hourly-rate').value
                }
            });
            showToast(data.message);
            $('project-form').reset();
            await loadProjects();
        });
    });

    $('edit-form').addEventListener('submit', (event) => {
        event.preventDefault();
        run(async () => {
            const data = await apiRequest(`/api/stages/${$('edit-stage-id').value}`, {
                method: 'PUT',
                body: {
                    workType: $('edit-worktype').value,
                    employeeName: $('edit-employee').value,
                    hours: $('edit-hours').value,
                    hourlyRate: $('edit-rate').value
                }
            });
            showToast(data.message);
            closeModal('edit-modal');
            await loadProjects();
        });
    });

    $('user-form').addEventListener('submit', (event) => {
        event.preventDefault();
        run(async () => {
            const id = $('user-id').value;
            const body = {
                login: $('user-login').value,
                password: $('user-password').value,
                role: $('user-role').value
            };
            const data = id
                ? await apiRequest(`/api/users/${id}`, { method: 'PUT', body })
                : await apiRequest('/api/users', { method: 'POST', body });
            showToast(data.message);
            resetUserForm();
            await loadUsers();
            if (id && Number(id) === state.user.id) {
                state.user.login = data.user.login;
                showUserInfo();
            }
        });
    });
    $('user-cancel-btn').addEventListener('click', resetUserForm);

    let searchTimer = null;
    $('search-input').addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => run(loadProjects), SEARCH_DEBOUNCE_MS);
    });
    $('sort-select').addEventListener('change', () => run(loadProjects));
    $('order-select').addEventListener('change', () => run(loadProjects));

    $('manage-users-btn').addEventListener('click', () => run(openUsersModal));
    $('logout-btn').addEventListener('click', () => run(async () => {
        await apiRequest('/api/logout', { method: 'POST' });
        window.location.href = '/index.html';
    }));

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', closeAllModals);
    });
    document.querySelectorAll('.modal-backdrop').forEach((modal) => {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) closeAllModals();
        });
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeAllModals();
    });
}

function showUserInfo() {
    $('user-info').textContent = `${state.user.login} · ${isAdmin() ? 'Администратор' : 'Пользователь'}`;
}

function fillWorkTypeSelects() {
    $('work-type').append(new Option('-- Выберите вид работ --', ''));
    Object.entries(state.workTypes).forEach(([value, label]) => {
        $('work-type').append(new Option(label, value));
        $('edit-worktype').append(new Option(label, value));
    });
}

async function init() {
    state.user = await apiRequest('/api/me');
    state.workTypes = await apiRequest('/api/projects/work-types');

    showUserInfo();
    document.querySelectorAll('.admin-only').forEach((node) => { node.hidden = !isAdmin(); });

    fillWorkTypeSelects();
    bindEvents();
    await loadProjects();
}

document.addEventListener('DOMContentLoaded', () => run(init));
