const AppError = require('./AppError');
const { roundMoney } = require('./money');
const { ROLE, WORK_TYPES, LIMITS, PATTERNS } = require('../config/constants');

function requireString(value, fieldName) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new AppError(`Поле «${fieldName}» обязательно для заполнения`);
    }
    return value.trim();
}

function validateLogin(login) {
    const value = requireString(login, 'Логин');
    if (!PATTERNS.LOGIN.test(value)) {
        throw new AppError('Логин должен содержать от 3 до 20 символов (латиница и цифры)');
    }
    return value;
}

function validatePassword(password) {
    if (typeof password !== 'string' || !PATTERNS.PASSWORD.test(password)) {
        throw new AppError('Пароль должен содержать от 6 до 64 символов и хотя бы одну цифру');
    }
    return password;
}

function validateRole(role) {
    const isEmpty = role === '' || role === null || role === undefined;
    const value = Number(role);
    if (isEmpty || ![ROLE.USER, ROLE.ADMIN].includes(value)) {
        throw new AppError('Некорректная роль пользователя');
    }
    return value;
}

function parseId(value) {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1) {
        throw new AppError('Некорректный идентификатор');
    }
    return id;
}

function validateStageData(body, { withProjectName }) {
    const result = {};

    if (withProjectName) {
        const projectName = requireString(body.projectName, 'Название проекта');
        if (projectName.length > LIMITS.MAX_PROJECT_NAME_LENGTH) {
            throw new AppError(`Название проекта не длиннее ${LIMITS.MAX_PROJECT_NAME_LENGTH} символов`);
        }
        result.projectName = projectName;
    }

    if (!Object.hasOwn(WORK_TYPES, body.workType)) {
        throw new AppError('Выберите вид работ из списка');
    }
    result.workType = body.workType;

    const employeeName = requireString(body.employeeName, 'Ф.И.О. сотрудника');
    if (!PATTERNS.PERSON_NAME.test(employeeName)) {
        throw new AppError('Ф.И.О. должно содержать только буквы, пробелы, точки и дефисы (от 2 символов)');
    }
    result.employeeName = employeeName;

    const hours = Number(body.hours);
    if (!Number.isInteger(hours) || hours < 1 || hours > LIMITS.MAX_HOURS) {
        throw new AppError(`Количество часов — целое число от 1 до ${LIMITS.MAX_HOURS}`);
    }
    result.hours = hours;

    const hourlyRate = Number(body.hourlyRate);
    if (!Number.isFinite(hourlyRate) || hourlyRate <= 0 || hourlyRate > LIMITS.MAX_HOURLY_RATE) {
        throw new AppError(`Стоимость часа — число больше 0 и не более ${LIMITS.MAX_HOURLY_RATE}`);
    }
    result.hourlyRate = roundMoney(hourlyRate);

    return result;
}

module.exports = {
    validateLogin,
    validatePassword,
    validateRole,
    validateStageData,
    parseId
};
