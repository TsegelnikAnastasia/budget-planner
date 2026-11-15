class Project {
    constructor(name, type, employee, hours, rate) {
        this.name = name;
        this.type = type;
        this.employee = employee;
        this.hours = hours;
        this.rate = rate;
    }
    getCost() {
        return this.hours * this.rate;
    }
}

document.addEventListener('DOMContentLoaded', function () {
    let currentUserRole = 0;
    const modal = document.getElementById('edit-modal');
    const closeModal = document.getElementById('close-modal');
    const editForm = document.getElementById('edit-form');

    async function checkRoleAndHideForm() {
        try {
            const response = await fetch('/api/me');
            if (response.ok) {
                const data = await response.json();
                currentUserRole = data.role;
                if (data.role !== 1) {
                    const formSection = document.getElementById('project-form').closest('section');
                    if (formSection) formSection.style.display = 'none';
                
            } else {
                const manageUsersBtn = document.getElementById('manage-users-btn');
                    if (manageUsersBtn) {
                        manageUsersBtn.style.display = 'block';
                        manageUsersBtn.addEventListener('click', () => {
                            openUsersModal(); 
                        });
                    }     
                }           
            }
        } catch (error) {
            console.error('Ошибка проверки роли:', error);
        }
    }

    async function loadProjects() {
        try {
            const searchInput = document.getElementById('search-input');
            const sortSelect = document.getElementById('sort-select');
            const orderSelect = document.getElementById('order-select');
            const projectsList = document.getElementById('projects-list');

            const searchValue = searchInput ? searchInput.value : '';
            const sortByValue = sortSelect ? sortSelect.value : '';
            const orderValue = orderSelect ? orderSelect.value : 'asc';

            let url = `/api/projects?search=${encodeURIComponent(searchValue)}`;
            if (sortByValue) url += `&sortBy=${sortByValue}&order=${orderValue}`;

            const response = await fetch(url);
            if (!response.ok) throw new Error('Ошибка загрузки');
            const projects = await response.json();
            
            projectsList.innerHTML = '';

            if (projects.length === 0) {
                projectsList.innerHTML = '<p id="empty-message">Проекты не найдены</p>';
                return;
            }

            const typeNames = {
                'requirements': 'Работа над требованиями',
                'architecture': 'Разработка архитектуры',
                'implementation': 'Реализация',
                'testing': 'Тестирование'
            };

            projects.forEach(project => {
                let baseSalaryCost = 0;
                let totalHours = 0;
                const typesData = {};

                project.stages.forEach(stage => {
                    const cost = stage.hours * stage.hourlyRate;
                    baseSalaryCost += cost;
                    totalHours += stage.hours;
                    const typeName = typeNames[stage.workType] || stage.workType;
                    if (!typesData[typeName]) typesData[typeName] = { cost: 0, employees: [] };
                    typesData[typeName].cost += cost;
                    if (!typesData[typeName].employees.includes(stage.employeeName)) {
                        typesData[typeName].employees.push(stage.employeeName);
                    }
                });

                const overheads = baseSalaryCost * 0.20;
                const riskBuffer = baseSalaryCost * 0.10;
                const subTotal = baseSalaryCost + overheads + riskBuffer;
                const vat = subTotal * 0.20;
                const totalCommercialCost = subTotal + vat;

                const projectCard = document.createElement('div');
                projectCard.classList.add('project-item');

                const h3 = document.createElement('h3');
                h3.textContent = project.name;
                projectCard.appendChild(h3);

                const pTotal = document.createElement('p');
                pTotal.innerHTML = `
                    <div style="font-size: 14px; color: #555; line-height: 1.4;">
                       <p style="margin-bottom: 5px;"><strong>Общее количество часов:</strong> ${totalHours} ч.</p>
                        • ФОТ (Себестоимость работ): <strong>${baseSalaryCost.toFixed(2)} руб.</strong><br>
                        • Накладные расходы компании (20%): <strong>${overheads.toFixed(2)} руб.</strong><br>
                        • Буфер на риски разработки (10%): <strong>${riskBuffer.toFixed(2)} руб.</strong><br>
                        • Налог НДС (20%): <strong>${vat.toFixed(2)} руб.</strong><br>
                        <hr style="border: 0; border-top: 1px dashed #ccc; margin: 8px 0;">
                        <div style="background: #e8f4f8; padding: 10px; border-radius: 6px; margin-top: 10px; border-left: 4px solid #2c3e50;">
                            <span style="font-size: 18px; color: #2c3e50;">
                                <strong>Итого для заказчика:</strong> ${totalCommercialCost.toFixed(2)} руб.
                            </span>
                        </div>
                    </div>
                `;
                projectCard.appendChild(pTotal);

                for (const type in typesData) {
                    const pType = document.createElement('p');
                    pType.style.fontSize = '13px';
                    pType.style.color = '#666';
                    pType.innerHTML = `• <strong>${type}:</strong> ${typesData[type].employees.length} спец. (${typesData[type].employees.join(', ')}), себестоимость этапа: ${typesData[type].cost.toFixed(2)} руб.`;
                    projectCard.appendChild(pType);
                }

                // Кнопки для админа
                if (currentUserRole === 1) {
                    const btnDelete = document.createElement('button');
                    btnDelete.textContent = 'Удалить проект';
                    btnDelete.className = 'btn';
                    btnDelete.style.backgroundColor = '#e74c3c';
                    btnDelete.style.marginTop = '10px';
                    btnDelete.style.fontSize = '12px';
                    btnDelete.addEventListener('click', async () => {
                        if (confirm(`Вы действительно хотите удалить проект "${project.name}"?`)) {
                            const res = await fetch(`/api/projects/${project.id}`, { method: 'DELETE' });
                            if (res.ok) loadProjects();
                        }
                    });

                    const btnEdit = document.createElement('button');
                    btnEdit.textContent = 'Редактировать';
                    btnEdit.className = 'btn';
                    btnEdit.style.backgroundColor = '#f39c12';
                    btnEdit.style.marginTop = '10px';
                    btnEdit.style.marginRight = '10px';
                    btnEdit.style.fontSize = '12px';
                    btnEdit.addEventListener('click', () => {
                        const select = document.getElementById('edit-stage-select');
                        select.innerHTML = ''; 

                        project.stages.forEach((stage) => {
                            const option = document.createElement('option');
                            option.value = stage.id;
                            
                            const typeName = typeNames[stage.workType] || stage.workType;
                            option.textContent = `${typeName} - ${stage.employeeName}`;
                            
                            option.dataset.employee = stage.employeeName;
                            option.dataset.hours = stage.hours;
                            option.dataset.rate = stage.hourlyRate;
                            option.dataset.worktype = stage.workType;

                            select.appendChild(option);
                        });

                        select.onchange = function() {
                            const selectedOption = select.options[select.selectedIndex];
                            document.getElementById('edit-stage-id').value = selectedOption.value;
                            document.getElementById('edit-employee').value = selectedOption.dataset.employee;
                            document.getElementById('edit-hours').value = selectedOption.dataset.hours;
                            document.getElementById('edit-rate').value = selectedOption.dataset.rate;
                            document.getElementById('edit-worktype').value = selectedOption.dataset.worktype;
                        };

                        select.onchange();

                        modal.style.display = 'flex';
                    });

                    projectCard.appendChild(btnEdit);
                    projectCard.appendChild(btnDelete);
                }
                projectsList.appendChild(projectCard);
            });
        } catch (error) {
            console.error('Ошибка:', error);
            document.getElementById('projects-list').innerHTML = `<p style="color: red;">Ошибка загрузки данных: ${error.message}</p>`;
        }
    }

    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const stageId = document.getElementById('edit-stage-id').value;
            const employee = document.getElementById('edit-employee').value;
            const hours = document.getElementById('edit-hours').value;
            const rate = document.getElementById('edit-rate').value;
            const workType = document.getElementById('edit-worktype').value;

            const response = await fetch(`/api/projects/${stageId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employeeName: employee, hours, hourlyRate: rate, workType })
            });

            if (response.ok) {
                modal.style.display = 'none';
                loadProjects();
            } else {
                alert('Ошибка при обновлении');
            }
        });
    }

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    checkRoleAndHideForm().then(loadProjects);

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        let timeout = null;
        searchInput.addEventListener('input', function () {
            clearTimeout(timeout);
            timeout = setTimeout(loadProjects, 300);
        });
    }
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) sortSelect.addEventListener('change', loadProjects);
    const orderSelect = document.getElementById('order-select');
    if (orderSelect) orderSelect.addEventListener('change', loadProjects);

    const form = document.getElementById('project-form');
    if (form) {
        form.addEventListener('submit', async function (event) {
            event.preventDefault();
            const name = document.getElementById('project-name').value;
            const type = document.getElementById('work-type').value;
            const employee = document.getElementById('employee-name').value;
            const hours = document.getElementById('hours').value;
            const rate = document.getElementById('hourly-rate').value;

            const res = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectName: name, workType: type, employeeName: employee, hours, hourlyRate: rate })
            });
            if (res.ok) {
                form.reset();
                loadProjects();
            }
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function () {
            const res = await fetch('/api/logout', { method: 'POST' });
            if (res.ok) window.location.href = '/index.html';
        });
    }

    async function openUsersModal() {
        const modal = document.getElementById('users-modal');
        const list = document.getElementById('users-list');
        modal.style.display = 'flex';
        list.innerHTML = '<p>Загрузка...</p>';

        try {
            const response = await fetch('/api/users');
            const users = await response.json();

            list.innerHTML = ''; // Очищаем

            users.forEach(user => {
                const userDiv = document.createElement('div');
                userDiv.style.display = 'flex';
                userDiv.style.justifyContent = 'space-between';
                userDiv.style.alignItems = 'center';
                userDiv.style.padding = '10px';
                userDiv.style.borderBottom = '1px solid #eee';

                const info = document.createElement('span');
                info.textContent = `${user.login} (${user.role === 1 ? 'Админ' : 'Пользователь'})`;

                const btnDelete = document.createElement('button');
                btnDelete.textContent = 'Удалить';
                btnDelete.className = 'btn';
                btnDelete.style.backgroundColor = '#e74c3c';
                btnDelete.style.padding = '5px 10px';
                btnDelete.style.fontSize = '12px';

                btnDelete.addEventListener('click', async () => {
                    if (confirm(`Удалить пользователя ${user.login}?`)) {
                        const res = await fetch(`/api/users/${user.id}`, { method: 'DELETE' });
                        if (res.ok) {
                            openUsersModal(); 
                        } else {
                            const data = await res.json();
                            alert(data.message);
                        }
                    }
                });

                userDiv.appendChild(info);
                userDiv.appendChild(btnDelete);
                list.appendChild(userDiv);
            });

        } catch (error) {
            console.error(error);
            list.innerHTML = '<p style="color: red;">Ошибка загрузки</p>';
        }
    }

    const closeUsersModal = document.getElementById('close-users-modal');
    if (closeUsersModal) {
        closeUsersModal.addEventListener('click', () => {
            document.getElementById('users-modal').style.display = 'none';
        });
    }

});