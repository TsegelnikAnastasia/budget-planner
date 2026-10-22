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
    const allProjects = [];
    function renderProjects() {
        projectsList.innerHTML ='';   
        if (allProjects.length === 0){         
            const emptyP = document.createElement('p');
            emptyP.id = 'empty-message';
            emptyP.textContent = 'Пока нет добавленных проектов.';
            projectsList.appendChild(emptyP);
            return;
        }
        const uniqueNames = [];
        allProjects.forEach(p => {
            if (!uniqueNames.includes(p.name)) uniqueNames.push(p.name);
        });
        uniqueNames.forEach(projectName =>{
            const tasks = allProjects.filter(p => p.name === projectName);
            let totalCost =0;
            tasks.forEach(task => {
                totalCost += task.getCost();
            });
            const projectCard =document.createElement('div');
            projectCard.classList.add('project-item');
            const h3 = document.createElement('h3');
            h3.textContent = projectName;
            projectCard.appendChild(h3);
            const pTotal = document.createElement('P');
            pTotal.innerHTML = `<strong>Итоговая стоимость:</strong>${totalCost} руб.`;
            projectCard.appendChild(pTotal);
            const uniqueTypes = [];
            tasks.forEach(t => {
                if (!uniqueTypes.includes(t.type)) uniqueTypes.push(t.type);
            });
            const typeNames= {
                'requirements': 'Работа над требованиями',
                'architecture': 'Разработка архитектуры',
                'implementation': 'Реализация',
                'testing': 'Тестирование'
            };
            uniqueTypes.forEach(type => {
                const typeTasks = tasks.filter (t => t.type === type);
                let typeCost = 0;
                const uniqueEmployees = [];
                typeTasks.forEach(t => {
                    typeCost += t.getCost();
                    if (!uniqueEmployees.includes(t.employee)) uniqueEmployees.push(t.employee);
                });
                const rusTypeName = typeNames[type] || type;
                const pType = document.createElement('p');
                pType.innerHTML = `<strong>${rusTypeName}:</strong> ${uniqueEmployees.length} спец. (${uniqueEmployees.join(', ')}), стоимость: ${typeCost} руб.`;
                projectCard.appendChild(pType);
                });
                projectsList.appendChild(projectCard);
            });
        }
        form.addEventListener('submit',function(event){
        event.preventDefault();
        const projectName=document.getElementById('project-name').value;
        const workType=document.getElementById('work-type').value;
        const employeeName=document.getElementById('employee-name').value;
        const hours=document.getElementById('hours').value;
        const hourlyRate = document.getElementById('hourly-rate').value;
        const project = new Project(
            projectName,
            workType,
            employeeName,
            Number(hours),
            Number(hourlyRate)
        );
        allProjects.push(project);
        form.reset();
        renderProjects();
    });
});


