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
    console.log('Страница загружена!');
    const form=document.getElementById('project-form'); 
    const projectsList=document.getElementById('projects-list');

    async function loadProjects(){
        try{
            const response = await fetch('/api/projects');
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Ошибка загрузки');
             }
             const stages = await response.json();
             projectsList.innerHTML='';
             if (stages.length===0){
                const emptyP = document.createElement('p');
                emptyP.id = 'empty-message';
                emptyP.textContent = 'Пока нет добавленных проектов.';
                projectsList.appendChild(emptyP);
                return;
             }
             const projectData = {}
             const typeNames = {
                'requirements': 'Работа над требованиями',
                'architecture': 'Разработка архитектуры',
                'implementation': 'Реализация',
                'testing': 'Тестирование'
            };
            stages.forEach(stage => {
                const pName = stage.project.name;
                if (!projectData[pName]) projectData[pName]=[];
                projectData[pName].push({
                    type: typeNames[stage.workType]|| stage.workType,
                    employee: stage.employeeName,
                    cost: stage.hours * stage.hourlyRate
                });
            });
            for (const projectName in projectData){
                const tasks = projectData[projectName];
                let totalCost = 0;
                tasks.forEach(t => totalCost += t.cost);
                const projectCard=document.createElement('div');
                projectCard.classList.add('project-item');
                const h3 = document.createElement('h3');
                h3.textContent = projectName;
                projectCard.appendChild(h3);
                const pTotal = document.createElement('p');
                pTotal.innerHTML = `<strong>Итоговая стоимость:</strong> ${totalCost} руб.`;
                projectCard.appendChild(pTotal);
                const typesData = {};
                tasks.forEach(t => {
                    if (!typesData[t.type]) typesData[t.type] = { cost: 0, employees: [] };
                    typesData[t.type].cost += t.cost;
                    if (!typesData[t.type].employees.includes(t.employee)) {
                        typesData[t.type].employees.push(t.employee);
                    }
                });

                for (const type in typesData) {
                    const pType = document.createElement('p');
                    pType.innerHTML = `<strong>${type}:</strong> ${typesData[type].employees.length} спец. (${typesData[type].employees.join(', ')}), стоимость: ${typesData[type].cost} руб.`;
                    projectCard.appendChild(pType);
            }
            projectsList.appendChild(projectCard);
        }
    } catch (error) {
        console.error('Ошибка:', error);
            projectsList.innerHTML = `<p style="color: red;">Ошибка загрузки данных: ${error.message}</p>`;
    }
}
loadProjects();
form.addEventListener('submit', async function (event) {
        event.preventDefault();

        const name = document.getElementById('project-name').value;
        const type = document.getElementById('work-type').value;
        const employee = document.getElementById('employee-name').value;
        const hours = document.getElementById('hours').value;
        const rate =document.getElementById('hourly-rate').value;
try {
    const response = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    projectName: name,
                    workType: type,
                    employeeName: employee,
                    hours: hours,
                    hourlyRate: rate
                })
            });
            if (response.ok){
                form.reset();
                loadProjects();
            }else {
                alert('Ошибка при сохранении. Проверьте вход в систему');
            }
        }catch (error) {
            console.error('Ошибка сети: ', error);
        }
    });
});
