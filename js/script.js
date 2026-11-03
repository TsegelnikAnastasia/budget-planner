class Project {
    constructor(name, type, employee, hours, rate){
        this.name =name;
        this.type = type;
        this.employee = employee;
        this.hours = hours;
        this.rate =rate;
    }
    getCost(){
        return this.hours*this.rate;
    }
}

document.addEventListener('DOMContentLoaded', function () {  
    async function checkRoleAndHideForm() {
        try {
            const response = await fetch('/api/me');
            if (response.ok) {
                const data = await response.json();
                 if (data.role !== 1) {
                    const formSection = document.getElementById('project-form').closest('section');
                    if (formSection) {
                        formSection.style.display = 'none'; // Форма исчезает!
                    }
                }
            }
        } catch (error) {
            console.error('Ошибка проверки роли:', error);
        }
    }

    checkRoleAndHideForm();
    
    console.log('Страница загружена!');
    const form=document.getElementById('project-form'); 
    const projectsList=document.getElementById('projects-list');

    const searchInput= document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    const orderSelect= document.getElementById('order-select');

    async function loadProjects(){
        try{
            const searchValue = searchInput ? searchInput.value : '';
            const sortByValue = sortSelect ? sortSelect.value : '';
            const orderValue = orderSelect ? orderSelect.value : 'asc';
            let url = '/api/projects?';
            if (searchValue) url += `search=${encodeURIComponent(searchValue)}&`;
            if (sortByValue) url += `sortBy=${sortByValue}&`;
            url +=  `order=${orderValue}`;

            const response = await fetch(url);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Ошибка загрузки');
             }
             const projects = await response.json();
             projectsList.innerHTML='';
             if (projects.length===0){
                const emptyP = document.createElement('p');
                emptyP.id = 'empty-message';
                emptyP.textContent = 'Проекты не найдены';
                projectsList.appendChild(emptyP);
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
                const overheads = baseSalaryCost * 0.20;     // 20% Накладные расходы
                const riskBuffer = baseSalaryCost * 0.10;    // 10% Резерв на риски
                const subTotal = baseSalaryCost + overheads + riskBuffer; // Без НДС
                const vat = subTotal * 0.20;                 // 20% НДС (Беларусь)
                const totalCommercialCost = subTotal + vat;  // Итог для заказчика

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
                        <span style="font-size: 16px; color: #2c3e50;">
                        <div style="background: #e8f4f8; padding: 10px; border-radius: 6px; margin-top: 10px; border-left: 4px solid #2c3e50;">
                        <span style="font-size: 18px; color: #2c3e50;">
                            <strong>Итого для заказчика:</strong> ${totalCommercialCost.toFixed(2)} руб.
                        </span>
                    </div>    
                        </span>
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

                projectsList.appendChild(projectCard);
        });
    } catch (error) {
        console.error('Ошибка:', error);
            projectsList.innerHTML = `<p style="color: red;">Ошибка загрузки данных: ${error.message}</p>`;
    }
}
loadProjects();
if(searchInput){
    let timeout = null;
    searchInput.addEventListener('input',function(){
        clearTimeout(timeout);
        timeout= setTimeout(() => {
            loadProjects();
        }, 300 );
    });
}
if (sortSelect) sortSelect.addEventListener('change', loadProjects);
if (orderSelect) orderSelect.addEventListener('change', loadProjects);
if (form){
    form.addEventListener('submit', async function (event){
        event.preventDefault();
        const name = document.getElementById('project-name').value;
            const type = document.getElementById('work-type').value;
            const employee = document.getElementById('employee-name').value;
            const hours = document.getElementById('hours').value;
            const rate = document.getElementById('hourly-rate').value;
            try {
                const response = await fetch('/api/projects', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        projectName:name,
                        workType: type,
                        employeeName:employee,
                        hours: hours,
                        hourlyRate: rate
                    })
                });
                if (response.ok) {
                    form.reset();
                    loadProjects();
                } else { alert('Ошибка при сохранении.');}
            } catch (error) { console.error('Ошибка сети: ', error);}
    });
}
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn){
    logoutBtn.addEventListener('click',async function(){
        try {
            const response = await fetch('/api/logout', {
                method: 'POST',
                headers: { 'Content-Type' : 'application/json' }
            });
            if (response.ok) {
                window.location.href = '/index.html';
            } else { alert ('Произошла ошибка при выходе из системы'); }
        } catch(error) {
            console.error('Ошибка сети про логауте', error);
        }
    });
}
});