// Ждём, пока страница полностью загрузится
document.addEventListener('DOMContentLoaded', function () {   
    console.log('Страница загружена!');
    const form=document.getElementById('project-form'); 
    const projectsList=document.getElementById('projects-list');
    const emptyMessage=document.getElementById('empty-message');
    form.addEventListener('submit',function(event){
        event.preventDefault();
        const projectName=document.getElementById('project-name').value;
        const workType=document.getElementById('work-type').value;
        const employeeName=document.getElementById('employee-name').value;
        const hours=document.getElementById('hours').value;
        const hourlyRate = document.getElementById('hourly-rate').value;
        
        const projectItem=document.createElement('div');
        projectItem.classList.add('project-item');
       
        const h3=document.createElement('h3');
        h3.textContent=projectName;
        projectItem.appendChild(h3);

        const pWorkType = document.createElement('p');
        const strongWorkType=document.createElement('strong');
        strongWorkType.textContent='Вид работ: ';
        pWorkType.appendChild(strongWorkType);
        pWorkType.appendChild(document.createTextNode(workType));
        projectItem.appendChild(pWorkType);

        const pEmployee=document.createElement('p');
        const strongEmployee = document.createElement('strong');
        strongEmployee.textContent='Сотрудник: ';
        pEmployee.appendChild(strongEmployee);
        pEmployee.appendChild(document.createTextNode(employeeName));
        projectItem.appendChild(pEmployee);

        const pHours = document.createElement('p');
        const strongHours = document.createElement('strong');
        strongHours.textContent='Часов: ';
        pHours.appendChild(strongHours);
        pHours.appendChild(document.createTextNode(hours));
        projectItem.appendChild(pHours);

        const pRate = document.createElement('p');
        const strongRate = document.createElement('strong');
        strongRate.textContent='Стоимость часа: ';
        pRate.appendChild(strongRate);
        pRate.appendChild(document.createTextNode(hourlyRate+ ' руб.'));
        projectItem.appendChild(pRate);

        if (emptyMessage){ 
            emptyMessage.remove();
        }
        projectsList.appendChild(projectItem);
        form.reset();
        });
});