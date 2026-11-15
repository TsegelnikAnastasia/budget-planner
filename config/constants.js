const ROLE = Object.freeze({ USER: 0, ADMIN: 1 });

const WORK_TYPES = Object.freeze({
    requirements: 'Работа над требованиями',
    architecture: 'Разработка архитектуры',
    implementation: 'Реализация',
    testing: 'Тестирование'
});

const RATES = Object.freeze({
    OVERHEAD: 0.20,    // накладные расходы 20 %
    RISK_BUFFER: 0.10, // буфер на риски 10 %
    VAT: 0.20          // НДС 20 %
});

const LIMITS = Object.freeze({
    MAX_PROJECT_NAME_LENGTH: 100,
    MAX_HOURS: 10000,
    MAX_HOURLY_RATE: 100000
});

const PATTERNS = Object.freeze({
    LOGIN: /^[a-zA-Z0-9]{3,20}$/,
    PASSWORD: /^(?=.*\d).{6,64}$/,
    PERSON_NAME: /^[\p{L}][\p{L}\s.'-]{1,99}$/u
});

const BCRYPT_ROUNDS = 10;                
const SESSION_MAX_AGE_MS = 60 * 60 * 1000; 

module.exports = {
    ROLE,
    WORK_TYPES,
    RATES,
    LIMITS,
    PATTERNS,
    BCRYPT_ROUNDS,
    SESSION_MAX_AGE_MS
};
